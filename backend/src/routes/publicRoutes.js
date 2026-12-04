import express from "express";
import {
  getFullPortfolio,
  getPortfolioInfo,
  getPublicSkills,
  getPublicProjects,
  getPublicExperience,
  getPublicEducation,
  getPublicCertifications,
  getPublicAchievements,
  getPublicServices,
  getPublicTestimonials,
  getPublicSocialLinks,
  submitContactMessage,
  downloadResume,
} from "../controllers/publicController.js";
import { optionalAdmin } from "../middleware/auth.js";
import { contactRateLimiter } from "../middleware/rateLimiter.js";
import { validateRequest } from "../middleware/validate.js";
import { contactMessageValidator } from "../validators/contactValidator.js";

const router = express.Router();

router.get("/portfolio", optionalAdmin, getFullPortfolio);
router.get("/info", getPortfolioInfo);
router.get("/skills", optionalAdmin, getPublicSkills);
router.get("/projects", optionalAdmin, getPublicProjects);
router.get("/experience", optionalAdmin, getPublicExperience);
router.get("/education", optionalAdmin, getPublicEducation);
router.get("/certifications", optionalAdmin, getPublicCertifications);
router.get("/achievements", optionalAdmin, getPublicAchievements);
router.get("/services", optionalAdmin, getPublicServices);
router.get("/testimonials", optionalAdmin, getPublicTestimonials);
router.get("/social-links", getPublicSocialLinks);
router.get("/resume/download", downloadResume);
router.post("/contact", contactRateLimiter, contactMessageValidator, validateRequest, submitContactMessage);

export default router;
