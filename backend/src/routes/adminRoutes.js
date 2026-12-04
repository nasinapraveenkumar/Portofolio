import express from "express";
import { protectAdmin } from "../middleware/auth.js";
import { validateRequest } from "../middleware/validate.js";
import {
  getDashboardStats,
  getProfile,
  updateProfile,
  getSiteSettings,
  updateSiteSettings,
  reorderSections,
} from "../controllers/adminDashboardController.js";
import { listMessages, updateMessageStatus, deleteMessage } from "../controllers/messageController.js";
import {
  handleSingleImageUpload,
  handleMultipleImagesUpload,
  handleDocumentUpload,
  handleResumeUpload,
  deleteResume,
  deleteUploadedAsset,
} from "../controllers/uploadController.js";
import {
  parseUploadedResume,
  applyReviewedResumeImport,
} from "../controllers/resumeImportController.js";
import { uploadImage, uploadDocument, uploadResumePdf, uploadResumeForParse } from "../middleware/upload.js";
import { RESOURCE_CONFIGS } from "../services/resourceConfig.js";
import { createCrudHandlers } from "../controllers/crudControllerFactory.js";
import {
  skillValidator,
  projectValidator,
  experienceValidator,
  educationValidator,
  certificationValidator,
  achievementValidator,
  serviceValidator,
  testimonialValidator,
  socialLinkValidator,
} from "../validators/resourceValidators.js";

const router = express.Router();

// Every admin route requires authenticated admin session
router.use(protectAdmin);

// Dashboard overview & analytics
router.get("/dashboard", getDashboardStats);

// Profile (Hero, About, Contact Info, Resume metadata)
router.get("/profile", getProfile);
router.put("/profile", updateProfile);

// Site Settings (SEO, Appearance, Navigation, Footer, Sections)
router.get("/settings", getSiteSettings);
router.put("/settings", updateSiteSettings);
router.put("/settings/sections/reorder", reorderSections);

// Messages management
router.get("/messages", listMessages);
router.patch("/messages/:id/status", updateMessageStatus);
router.delete("/messages/:id", deleteMessage);

// File uploads
router.post("/uploads/image", uploadImage.single("file"), handleSingleImageUpload);
router.post("/uploads/images", uploadImage.array("files", 10), handleMultipleImagesUpload);
router.post("/uploads/document", uploadDocument.single("file"), handleDocumentUpload);
router.post("/uploads/resume", uploadResumePdf.single("file"), handleResumeUpload);
router.delete("/uploads/resume", deleteResume);
router.delete("/uploads/file", deleteUploadedAsset);

// Smart Resume Auto-Parser & Review Import
router.post("/resume-import/parse", uploadResumeForParse.single("file"), parseUploadedResume);
router.post("/resume-import/apply", applyReviewedResumeImport);

// Dynamic CRUD resources
const RESOURCE_VALIDATORS = {
  skills: skillValidator,
  projects: projectValidator,
  experience: experienceValidator,
  education: educationValidator,
  certifications: certificationValidator,
  achievements: achievementValidator,
  services: serviceValidator,
  testimonials: testimonialValidator,
  "social-links": socialLinkValidator,
};

for (const [resourceKey, config] of Object.entries(RESOURCE_CONFIGS)) {
  const handlers = createCrudHandlers(config);
  const validators = RESOURCE_VALIDATORS[resourceKey] || [];

  router.get(`/${resourceKey}`, handlers.list);
  router.put(`/${resourceKey}/reorder`, handlers.reorder);
  router.get(`/${resourceKey}/:id`, handlers.getById);
  router.post(`/${resourceKey}`, validators, validateRequest, handlers.create);
  router.put(`/${resourceKey}/:id`, validators, validateRequest, handlers.update);
  router.patch(`/${resourceKey}/:id/status`, handlers.toggleStatus);
  router.delete(`/${resourceKey}/:id`, handlers.remove);
}

export default router;
