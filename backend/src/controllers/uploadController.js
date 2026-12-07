import { Profile } from "../models/Profile.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { deleteUploadedFile, persistUploadedAsset } from "../utils/fileHelper.js";
import { logActivity } from "../utils/activityLogger.js";
import { invalidatePortfolioCache } from "../utils/portfolioCache.js";

export const handleSingleImageUpload = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError("No image file provided", 400);
  }

  const fileUrl = `/uploads/images/${req.file.filename}`;
  await persistUploadedAsset({
    url: fileUrl,
    filePath: req.file.path,
    fileName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
  });

  if (req.body.replaceUrl) {
    await deleteUploadedFile(req.body.replaceUrl);
  }

  await logActivity({
    action: "upload",
    entityType: "Image",
    summary: `Uploaded image: ${req.file.originalname}`,
    adminId: req.admin._id,
  });

  res.status(201).json({
    success: true,
    message: "Image uploaded successfully",
    data: {
      url: fileUrl,
      fileName: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
    },
  });
});

export const handleMultipleImagesUpload = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new AppError("No image files provided", 400);
  }

  const uploaded = await Promise.all(
    req.files.map(async (file) => {
      const url = `/uploads/images/${file.filename}`;
      await persistUploadedAsset({
        url,
        filePath: file.path,
        fileName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
      });
      return {
        url,
        fileName: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
      };
    })
  );

  await logActivity({
    action: "upload",
    entityType: "Images",
    summary: `Uploaded ${uploaded.length} image(s)`,
    adminId: req.admin._id,
  });

  res.status(201).json({
    success: true,
    message: `${uploaded.length} image(s) uploaded successfully`,
    data: uploaded,
  });
});

export const handleDocumentUpload = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError("No file provided", 400);
  }

  const fileUrl = `/uploads/documents/${req.file.filename}`;
  const fileType = req.file.mimetype === "application/pdf" ? "pdf" : "image";

  await persistUploadedAsset({
    url: fileUrl,
    filePath: req.file.path,
    fileName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
  });

  if (req.body.replaceUrl) {
    await deleteUploadedFile(req.body.replaceUrl);
  }

  await logActivity({
    action: "upload",
    entityType: "Document",
    summary: `Uploaded document: ${req.file.originalname}`,
    adminId: req.admin._id,
  });

  res.status(201).json({
    success: true,
    message: "Document uploaded successfully",
    data: {
      url: fileUrl,
      fileType,
      fileName: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
    },
  });
});

export const handleResumeUpload = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError("No PDF resume file provided", 400);
  }

  let profile = await Profile.findOne({ singletonKey: "main" });
  if (!profile) {
    profile = await Profile.create({ singletonKey: "main" });
  }

  if (profile.resume?.fileUrl) {
    await deleteUploadedFile(profile.resume.fileUrl);
  }

  const fileUrl = `/uploads/documents/${req.file.filename}`;
  const fileBuffer = await persistUploadedAsset({
    url: fileUrl,
    filePath: req.file.path,
    fileName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
  });

  profile.resume = {
    fileUrl,
    fileName: req.file.originalname,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
    ...(fileBuffer ? { fileData: fileBuffer } : {}),
    lastUpdatedAt: new Date(),
    downloadEnabled: profile.resume?.downloadEnabled ?? true,
  };
  await profile.save();
  invalidatePortfolioCache();

  await logActivity({
    action: "upload",
    entityType: "Resume",
    summary: `Uploaded resume PDF: ${req.file.originalname}`,
    adminId: req.admin._id,
  });

  const safeResume = profile.resume.toObject();
  delete safeResume.fileData;

  res.status(201).json({
    success: true,
    message: "Resume uploaded successfully",
    data: safeResume,
  });
});

export const deleteResume = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ singletonKey: "main" });
  if (!profile || !profile.resume?.fileUrl) {
    throw new AppError("No resume found to delete", 404);
  }

  await deleteUploadedFile(profile.resume.fileUrl);
  profile.resume = {
    fileUrl: "",
    fileName: "",
    fileSize: 0,
    mimeType: "",
    fileData: undefined,
    lastUpdatedAt: null,
    downloadEnabled: false,
  };
  await profile.save();
  invalidatePortfolioCache();

  await logActivity({
    action: "delete",
    entityType: "Resume",
    summary: "Deleted resume PDF",
    adminId: req.admin._id,
  });

  res.json({
    success: true,
    message: "Resume deleted successfully",
    data: profile.resume,
  });
});

export const deleteUploadedAsset = asyncHandler(async (req, res) => {
  const { url } = req.body;
  if (!url) {
    throw new AppError("File URL is required", 400);
  }
  await deleteUploadedFile(url);
  res.json({ success: true, message: "File removed" });
});
