import { mkdir } from "node:fs/promises";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";

const currentDir = dirname(fileURLToPath(import.meta.url));
const uploadsDir = join(currentDir, "..", "..", "..", "..", "uploads");

const storage = multer.diskStorage({
  destination: async (_req, _file, callback) => {
    try {
      await mkdir(uploadsDir, { recursive: true });
      callback(null, uploadsDir);
    } catch (error) {
      callback(error);
    }
  },
  filename: (_req, file, callback) => {
    const extension = extname(file.originalname) || ".jpg";
    const safeBase = file.originalname
      .replace(extension, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);

    callback(null, `${Date.now()}-${safeBase || "plant-image"}${extension}`);
  }
});

function imageFileFilter(_req, file, callback) {
  if (!file.mimetype.startsWith("image/")) {
    callback(new Error("Only image uploads are allowed"));
    return;
  }

  callback(null, true);
}

export const plantImageUpload = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});
