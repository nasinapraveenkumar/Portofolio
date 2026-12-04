import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADS_ROOT = process.env.VERCEL
  ? path.resolve("/tmp", "uploads")
  : path.resolve(__dirname, "../../uploads");

/**
 * Safely removes a previously uploaded file if it resides inside /uploads/.
 * Never touches static assets in frontend /public/.
 */
export const deleteUploadedFile = async (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== "string") return false;
  if (!fileUrl.startsWith("/uploads/")) return false;

  const relativePath = fileUrl.replace(/^\/uploads\//, "");
  const resolved = path.resolve(UPLOADS_ROOT, relativePath);

  // Prevent path traversal outside UPLOADS_ROOT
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
