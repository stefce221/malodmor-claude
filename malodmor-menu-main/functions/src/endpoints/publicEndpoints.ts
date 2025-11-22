import { onRequest } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { db, formatDoc } from "../firebase";
import { HeaderInfo, Category, MenuItem } from "../types";

/**
 * Gets public info for the main menu page.
 */
export const getHomeInfo = onRequest(
  { cors: true },
  async (request, response) => {
    logger.info({ handler: "public/getHomeInfo" });
    try {
      const headerSnapshot = await db.collection("header_info").limit(1).get();
      const mainGroupSnapshot = await db
        .collection("groups")
        .where("isMainGroup", "==", true)
        .limit(1)
        .get();
      const headerInfo = headerSnapshot.empty
        ? null
        : formatDoc<HeaderInfo>(headerSnapshot.docs[0]);
      let categoriesInfo: Category[] = [];

      if (!mainGroupSnapshot.empty) {
        const mainGroup = formatDoc<any>(mainGroupSnapshot.docs[0]);

        const categoriesSnapshot = await db
          .collection("categories")
          .where("group.id", "==", mainGroup.id)
          .orderBy("order")
          .get();
        categoriesInfo = categoriesSnapshot.docs.map((doc) =>
          formatDoc<Category>(doc)
        );
      } else {
        const categoriesSnapshot = await db.collection("categories").get();
        categoriesInfo = categoriesSnapshot.docs.map((doc) =>
          formatDoc<Category>(doc)
        );
      }
      response.status(200).json({ info: { headerInfo, categoriesInfo } });
    } catch (error) {
      logger.error("Error in getHomeInfo:", error);
      response.status(500).send("Internal Server Error");
    }
  }
);

/**
 * Gets all items for a given category ID.
 */
export const getItemsForCategory = onRequest(
  { cors: true },
  async (request, response) => {
    if (request.method !== "GET") {
      response.status(405).send("Method Not Allowed");
      return;
    }

    try {
      const categoryId = request.path.split("/").pop();
      const limit = request.query.limit
        ? parseInt(request.query.limit as string, 10)
        : 8;
      const startAfterOrder = request.query.startAfter
        ? parseInt(request.query.startAfter as string, 10)
        : 0;

      if (!categoryId) {
        response.status(400).json({ message: "Category ID is required." });
        return;
      }

      let query = db
        .collection("items")
        .where("categoryId", "==", categoryId)
        .orderBy("order")
        .limit(limit);

      if (startAfterOrder > 0) {
        const startAfterDoc = await db
          .collection("items")
          .where("categoryId", "==", categoryId)
          .where("order", "==", startAfterOrder)
          .limit(1)
          .get();
        if (!startAfterDoc.empty) {
          query = query.startAfter(startAfterDoc.docs[0]);
        }
      }

      const itemsSnapshot = await query.get();
      const items = itemsSnapshot.docs.map((doc) => formatDoc<MenuItem>(doc));

      response.status(200).json({ items });
    } catch (error) {
      logger.error("Error in getItemsForCategory:", error);
      response.status(500).send("Internal Server Error");
    }
  }
);
