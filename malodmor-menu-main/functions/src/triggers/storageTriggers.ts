import { onDocumentDeleted } from "firebase-functions/v2/firestore";
import * as logger from "firebase-functions/logger";
import { initializeApp, getApps, App } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";

const IMAGE_BUCKET_NAME = "storage-resize-images";
const CLEANUP_APP_NAME = "storage-cleanup-app-v2"; // Use a new name to be safe

const getCleanupApp = (): App => {
  const existingApp = getApps().find((app) => app.name === CLEANUP_APP_NAME);
  if (existingApp) return existingApp;
  return initializeApp({ storageBucket: IMAGE_BUCKET_NAME }, CLEANUP_APP_NAME);
};

const deleteFile = async (filePath: string) => {
  const storage = getStorage(getCleanupApp());
  const file = storage.bucket(IMAGE_BUCKET_NAME).file(filePath);
  logger.info(
    `[DELETE ATTEMPT] Deleting: gs://${IMAGE_BUCKET_NAME}/${filePath}`
  );
  try {
    await file.delete();
    logger.log(`[DELETE SUCCESS] Successfully deleted: ${filePath}`);
  } catch (err: any) {
    if (err.code === 404) {
      logger.warn(
        `[DELETE INFO] File not found (this may be expected): ${filePath}`
      );
    } else {
      logger.error(`[DELETE FAILED] Could not delete file: ${filePath}`, err);
    }
  }
};

export const onItemDelete = onDocumentDeleted(
  "items/{itemId}",
  async (event) => {
    const deletedItemData = event.data?.data();
    if (!deletedItemData?.imageUrl) {
      logger.info(
        `[TRIGGER] Item ${event.params.itemId} has no image. Exiting.`
      );
      return;
    }

    const originalPath = deletedItemData.imageUrl; // e.g., "uploads/image.jpg"
    logger.info(
      `[TRIGGER] Cleanup triggered for item ${event.params.itemId} with original path: ${originalPath}`
    );

    const pathParts = originalPath.split("/");
    const fileName = pathParts.pop() || "";
    const directory = pathParts.join("/");
    const fileNameWithoutExt = fileName.split(".").slice(0, -1).join(".");

    // This logic assumes the resized images are in the SAME FOLDER as the original.
    const filesToDelete = [originalPath];
    const sizes = ["200x200", "800x800"];
    sizes.forEach((size) => {
      const resizedPath = `${directory}/${fileNameWithoutExt}_${size}.webp`;
      filesToDelete.push(resizedPath);
    });

    logger.info("[TRIGGER] Constructed file paths to delete:", {
      files: filesToDelete,
    });

    await Promise.all(filesToDelete.map(deleteFile));
    logger.info(`[TRIGGER] Cleanup complete for item ${event.params.itemId}.`);
  }
);
