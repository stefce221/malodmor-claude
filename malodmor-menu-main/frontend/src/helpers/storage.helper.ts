import { PLACEHOLDER_IMAGE_URL } from "../config";

// --- THIS IS THE FIX ---
// We must use the bucket name where the images are ACTUALLY stored.
const BUCKET_NAME = "storage-resize-images";

// Read the base URL from the environment variables, as it's different for local vs. live
const STORAGE_BASE_URL = import.meta.env.VITE_STORAGE_BASE_URL;

if (!BUCKET_NAME || !STORAGE_BASE_URL) {
  throw new Error(
    "VITE_IMAGE_UPLOAD_BUCKET_NAME or VITE_STORAGE_BASE_URL is not defined."
  );
}

/**
 * Takes an original image path and returns the full public URL for the resized version.
 */
export const getResizedImageUrl = (
  originalPath?: string,
  size = "800x800"
): string => {
  if (!originalPath) {
    return PLACEHOLDER_IMAGE_URL;
  }

  const pathParts = originalPath.split("/");
  const fileName = pathParts.pop() || "";
  const directory = pathParts.join("/");
  const fileNameWithoutExt = fileName.split(".").slice(0, -1).join(".");

  const newFileName = `${fileNameWithoutExt}_${size}.webp`;
  const fullPath = `${directory}/${newFileName}`;

  // Construct the correct URL based on the environment
  if (import.meta.env.DEV) {
    // Emulator URL format
    const encodedPath = encodeURIComponent(fullPath);
    return `${STORAGE_BASE_URL}/v0/b/${BUCKET_NAME}/o/${encodedPath}?alt=media`;
  } else {
    // Live Cloud Storage public URL format
    return `${STORAGE_BASE_URL}/${BUCKET_NAME}/${fullPath}`;
  }
};
