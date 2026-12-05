import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { UploadedAsset } from "../models/UploadedAsset.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADS_ROOT = process.env.VERCEL
  ? path.resolve("/tmp", "uploads")
  : path.resolve(__dirname, "../../uploads");

/**
 * Persists an uploaded file buffer into MongoDB so assets survive ephemeral disk restarts.
 */
export const persistUploadedAsset = async ({ url, filePath, fileName, mimeType, size }) => {
  try {
    const data = await fs.promises.readFile(filePath);
    await UploadedAsset.findOneAndUpdate(
      { url },
      { url, fileName, mimeType, size: size || data.length, data },
      { upsert: true, new: true }
    );
    return data;
  } catch (err) {
    console.error("Failed to persist asset in MongoDB:", err.message);
    return null;
  }
};

/**
 * Safely removes a previously uploaded file from both /uploads/ disk and MongoDB.
 */
export const deleteUploadedFile = async (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== "string") return false;
  if (!fileUrl.startsWith("/uploads/")) return false;

  await UploadedAsset.deleteOne({ url: fileUrl }).catch(() => {});

  const relativePath = fileUrl.replace(/^\/uploads\//, "");
  const resolved = path.resolve(UPLOADS_ROOT, relativePath);

  if (!resolved.startsWith(UPLOADS_ROOT + path.sep)) {
    return false;
  }

  try {
    await fs.promises.unlink(resolved);
    return true;
  } catch (err) {
    if (err.code !== "ENOENT") {
      console.error("Failed to remove file:", resolved, err.message);
    }
    return false;
  }
};
