import multer from "multer";
import path from "path";
import crypto from "crypto";
import fs from "fs";
import { UPLOADS_ROOT } from "../utils/fileHelper.js";
import { AppError } from "../utils/AppError.js";

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg", ".ico"]);

const DOC_MIME_TYPES = new Set(["application/pdf"]);
const DOC_EXTS = new Set([".pdf"]);

const createStorage = (subdir) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      const targetDir = path.join(UPLOADS_ROOT, subdir);
      ensureDir(targetDir);
      cb(null, targetDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const unique = crypto.randomBytes(12).toString("hex");
      cb(null, `${Date.now()}-${unique}${ext}`);
    },
  });

const maxImageMB = Number(process.env.MAX_IMAGE_SIZE_MB || 5);
const maxDocMB = Number(process.env.MAX_DOC_SIZE_MB || 10);

export const uploadImage = multer({
  storage: createStorage("images"),
  limits: { fileSize: maxImageMB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (IMAGE_MIME_TYPES.has(file.mimetype) && IMAGE_EXTS.has(ext)) {
      cb(null, true);
    } else {
      cb(new AppError("Invalid image type. Allowed: JPG, PNG, WEBP, GIF, SVG, ICO.", 400));
    }
  },
});

export const uploadDocument = multer({
  storage: createStorage("documents"),
  limits: { fileSize: maxDocMB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isPdf = DOC_MIME_TYPES.has(file.mimetype) && DOC_EXTS.has(ext);
    const isImage = IMAGE_MIME_TYPES.has(file.mimetype) && IMAGE_EXTS.has(ext);
    if (isPdf || isImage) {
      cb(null, true);
    } else {
      cb(new AppError("Invalid file type. Allowed: PDF or standard image formats.", 400));
    }
  },
});

export const uploadResumePdf = multer({
  storage: createStorage("documents"),
  limits: { fileSize: maxDocMB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (DOC_MIME_TYPES.has(file.mimetype) && DOC_EXTS.has(ext)) {
      cb(null, true);
    } else {
      cb(new AppError("Resume must be a PDF file.", 400));
    }
  },
});

const PARSE_RESUME_EXTS = new Set([".pdf", ".txt", ".md"]);
const PARSE_RESUME_MIMES = new Set(["application/pdf", "text/plain", "text/markdown"]);

export const uploadResumeForParse = multer({
  storage: createStorage("documents"),
  limits: { fileSize: maxDocMB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (PARSE_RESUME_EXTS.has(ext) || PARSE_RESUME_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError("Supported resume formats for auto-parsing: PDF, TXT, or MD.", 400));
    }
  },
});
