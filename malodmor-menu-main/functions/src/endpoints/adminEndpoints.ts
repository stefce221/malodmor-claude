import { onRequest } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { db, formatDoc } from "../firebase";
import { verifyAuth, requireAdmin } from "../helpers/auth.helper";
import { HttpsError } from "firebase-functions/v2/https";
import { Group, HeaderInfo, Category, MenuItem } from "../types";
import { getStorage } from "firebase-admin/storage";

// Helper to standardize error handling for protected routes
const handleAdminError = (response: any, error: any) => {
  if (error instanceof HttpsError) {
    response
      .status(error.httpErrorCode.status)
      .json({ message: error.message });
  } else {
    logger.error("An unexpected admin error occurred:", error);
    response.status(500).json({ message: "Internal Server Error" });
  }
};

// Generic factory for creating protected admin endpoints
const createAdminEndpoint = (
  handler: (request: any, response: any, authData: any) => Promise<void>
) => {
  return onRequest({ cors: true }, async (request, response) => {
    try {
      const authData = verifyAuth(request);
      requireAdmin(authData);
      await handler(request, response, authData);
    } catch (error) {
      handleAdminError(response, error);
    }
  });
};

// --- READ-ONLY ENDPOINTS ---

export const getMenuInfo = createAdminEndpoint(async (request, response) => {
  // This is your original getMenuInfo logic
  const headerInfoSnapshot = await db.collection("header_info").limit(1).get();
  const groupsSnapshot = await db.collection("groups").get();
  const categoriesSnapshot = await db
    .collection("categories")
    .orderBy("order")
    .get();
  const itemsSnapshot = await db.collection("items").orderBy("order").get();

  const header_info = headerInfoSnapshot.empty
    ? null
    : formatDoc<HeaderInfo>(headerInfoSnapshot.docs[0]);
  const groups = groupsSnapshot.docs.map((doc) => formatDoc<Group>(doc));
  const allItems = itemsSnapshot.docs.map((doc) => formatDoc<MenuItem>(doc));
  const categories = categoriesSnapshot.docs.map((catDoc) => {
    const items = allItems.filter((item) => item.categoryId === catDoc.id);
    return { ...formatDoc<Category>(catDoc), items };
  });

  response.status(200).json({ info: { header_info, categories, groups } });
});

// --- WRITE/EDIT ENDPOINTS (typically POST or PUT) ---

export const saveNewGroup = createAdminEndpoint(async (request, response) => {
  if (request.method !== "POST")
    return response.status(405).send("Method Not Allowed");
  const newGroupData = request.body.newGroup;
  if (!newGroupData)
    return response.status(400).json({ message: "Bad request" });

  newGroupData.isMainGroup = false;
  const existing = await db
    .collection("groups")
    .where("groupName", "==", newGroupData.groupName)
    .get();
  if (!existing.empty)
    return response
      .status(409)
      .json({ message: "Group with that name already exists" });

  const docRef = await db.collection("groups").add(newGroupData);
  response.status(201).json({ newGroup: { id: docRef.id, ...newGroupData } });
});

export const editGroupStatus = createAdminEndpoint(
  async (request, response) => {
    if (request.method !== "POST")
      return response.status(405).send("Method Not Allowed");
    const { id } = request.body;
    if (!id) return response.status(400).json({ message: "Missing group ID" });

    const batch = db.batch();
    const oldMainGroupSnapshot = await db
      .collection("groups")
      .where("isMainGroup", "==", true)
      .get();
    oldMainGroupSnapshot.docs.forEach((doc) =>
      batch.update(doc.ref, { isMainGroup: false })
    );

    const newMainGroupRef = db.collection("groups").doc(id);
    batch.update(newMainGroupRef, { isMainGroup: true });
    await batch.commit();

    const editedGroupDoc = await newMainGroupRef.get();
    response
      .status(200)
      .json({ editedGroup: formatDoc<Group>(editedGroupDoc) });
  }
);

export const deleteGroup = createAdminEndpoint(async (request, response) => {
  if (request.method !== "DELETE")
    return response.status(405).send("Method Not Allowed");
  const groupId = request.path.split("/").pop();
  if (!groupId)
    return response.status(400).json({ message: "Group ID missing." });

  logger.info(`Attempting to delete group ${groupId} and all its contents.`);
  const batch = db.batch();

  // 1. Find all categories in the group
  const categoriesSnapshot = await db
    .collection("categories")
    .where("group.id", "==", groupId)
    .get();

  // 2. For each category, find and delete all its items
  for (const categoryDoc of categoriesSnapshot.docs) {
    const itemsSnapshot = await db
      .collection("items")
      .where("categoryId", "==", categoryDoc.id)
      .get();
    itemsSnapshot.forEach((doc) => batch.delete(doc.ref)); // Add item deletion to batch
    batch.delete(categoryDoc.ref); // Add category deletion to batch
  }

  // 3. Delete the group itself
  const groupRef = db.collection("groups").doc(groupId);
  batch.delete(groupRef);

  // 4. Commit all deletions in one atomic operation
  await batch.commit();

  response.status(200).json({
    message: `Successfully deleted group ${groupId} and all its contents.`,
  });
});

export const editHeader = createAdminEndpoint(async (request, response) => {
  if (request.method !== "POST")
    return response.status(405).send("Method Not Allowed");
  const { id, restaurantNumber } = request.body;
  let header_info;
  if (id) {
    const docRef = db.collection("header_info").doc(id);
    await docRef.update({ restaurantNumber });
    header_info = formatDoc<HeaderInfo>(await docRef.get());
  } else {
    const docRef = await db.collection("header_info").add({ restaurantNumber });
    header_info = { id: docRef.id, restaurantNumber };
  }
  response.status(200).json({ header_info });
});

export const saveNewCategory = createAdminEndpoint(
  async (request, response) => {
    if (request.method !== "POST")
      return response.status(405).send("Method Not Allowed");
    const { newCategory } = request.body;
    if (!newCategory || !newCategory.group?.id)
      return response.status(400).json({ message: "Bad request" });

    const collectionRef = db.collection("categories");
    const q = collectionRef.where("group.id", "==", newCategory.group.id);
    const snapshot = await q.get();

    let maxOrder = 0;
    snapshot.forEach((doc) => {
      const order = doc.data().order;
      if (typeof order === "number" && order > maxOrder) {
        maxOrder = order;
      }
    });

    const dataToSave = {
      ...newCategory,
      section: newCategory.section || "food",
      order: maxOrder + 1,
    };

    const docRef = await collectionRef.add(dataToSave);
    response
      .status(201)
      .json({ newCategory: { id: docRef.id, ...dataToSave } });
  }
);

export const saveNewItem = createAdminEndpoint(async (request, response) => {
  if (request.method !== "POST")
    return response.status(405).send("Method Not Allowed");
  const { newItem } = request.body;
  if (!newItem || !newItem.categoryId)
    return response.status(400).json({ message: "Bad request" });

  const collectionRef = db.collection("items");
  const q = collectionRef.where("categoryId", "==", newItem.categoryId);
  const snapshot = await q.get();

  let maxOrder = 0;
  snapshot.forEach((doc) => {
    const order = doc.data().order;
    if (typeof order === "number" && order > maxOrder) {
      maxOrder = order;
    }
  });

  const dataToSave = { ...newItem, order: maxOrder + 1 };

  const docRef = await collectionRef.add(dataToSave);
  response.status(201).json({ newItem: { id: docRef.id, ...dataToSave } });
});

export const editCategory = createAdminEndpoint(async (request, response) => {
  if (request.method !== "POST")
    return response.status(405).send("Method Not Allowed");
  const { editedCategory } = request.body;
  if (!editedCategory || !editedCategory.id)
    return response.status(400).json({ message: "Bad request" });
  const { id, ...data } = editedCategory;
  const docRef = db.collection("categories").doc(id);
  await docRef.update(data);
  const updatedCategory = formatDoc<Category>(await docRef.get());
  response.status(200).json({ updatedCategory });
});

export const editItem = createAdminEndpoint(async (request, response) => {
  if (request.method !== "POST")
    return response.status(405).send("Method Not Allowed");
  const { editedItem } = request.body;
  if (!editedItem || !editedItem.id)
    return response.status(400).json({ message: "Bad request" });
  const { id, ...data } = editedItem;
  const docRef = db.collection("items").doc(id);
  await docRef.update(data);
  const updatedItem = formatDoc<MenuItem>(await docRef.get());
  response.status(200).json({ updatedItem });
});

export const updateDocumentsOrder = createAdminEndpoint(
  async (request, response) => {
    // The logic inside remains exactly the same
    if (request.method !== "POST")
      return response.status(405).send("Method Not Allowed");
    const { updates, collection } = request.body;
    if (!updates || !collection || !Array.isArray(updates)) {
      return response.status(400).json({ message: "Invalid request body" });
    }
    const batch = db.batch();
    updates.forEach((update) => {
      const docRef = db.collection(collection).doc(update.id);
      batch.update(docRef, { order: update.order });
    });
    await batch.commit();
    response.status(200).json({ message: "Order updated successfully." });
  }
);

// --- DELETE ENDPOINTS (typically DELETE) ---

const createAdminDeleteEndpoint = (collectionName: string) => {
  return createAdminEndpoint(async (request, response) => {
    if (request.method !== "DELETE")
      return response.status(405).send("Method Not Allowed");
    const id = request.path.split("/").pop();
    if (!id)
      return response
        .status(400)
        .json({ message: "ID missing from URL path." });

    await db.collection(collectionName).doc(id).delete();
    response.status(200).json({ message: "Successfully deleted" });
  });
};

export const deleteCategory = createAdminDeleteEndpoint("categories");
export const deleteItem = createAdminDeleteEndpoint("items");

export const getUploadUrl = createAdminEndpoint(async (request, response) => {
  if (request.method !== "POST")
    return response.status(405).send("Method Not Allowed");

  const { fileName, contentType } = request.body;
  if (!fileName || !contentType) {
    return response
      .status(400)
      .json({ message: "Missing fileName or contentType." });
  }

  try {
    const bucket = getStorage().bucket("storage-resize-images");
    const file = bucket.file(`uploads/${fileName}`);

    // Define options for the signed URL
    const options = {
      version: "v4" as const,
      action: "write" as const,
      expires: Date.now() + 15 * 60 * 1000, // 15 minutes
      contentType: contentType,
    };

    // Get a v4 signed URL for uploading a file
    const [url] = await file.getSignedUrl(options);

    // Return the URL and the path to be saved in Firestore
    response
      .status(200)
      .json({ signedUrl: url, filePath: `uploads/${fileName}` });
  } catch (error) {
    logger.error("Error creating signed URL:", error);
    response.status(500).send("Internal Server Error.");
  }
});
