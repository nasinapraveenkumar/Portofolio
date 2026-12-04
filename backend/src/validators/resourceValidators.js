import { body } from "express-validator";

export const skillValidator = [
  body("name").trim().notEmpty().withMessage("Skill name is required").isLength({ max: 80 }),
  body("category").optional().trim().isLength({ max: 80 }),
  body("proficiency").optional().isNumeric().isFloat({ min: 0, max: 100 }),
  body("experienceLevel")
    .optional()
    .isIn(["Beginner", "Intermediate", "Advanced", "Expert"]),
  body("status").optional().isIn(["published", "draft"]),
];

export const projectValidator = [
  body("title").trim().notEmpty().withMessage("Project title is required").isLength({ max: 140 }),
  body("description").notEmpty().withMessage("Project description is required"),
  body("status").optional().isIn(["published", "draft"]),
  body("projectStatus")
    .optional()
    .isIn(["Completed", "In Progress", "Planned", "Archived"]),
];

export const experienceValidator = [
  body("companyName").trim().notEmpty().withMessage("Company name is required"),
  body("position").trim().notEmpty().withMessage("Position is required"),
  body("startDate").trim().notEmpty().withMessage("Start date is required"),
  body("status").optional().isIn(["published", "draft"]),
];

export const educationValidator = [
  body("institutionName").trim().notEmpty().withMessage("Institution name is required"),
  body("degree").trim().notEmpty().withMessage("Degree is required"),
  body("startYear").trim().notEmpty().withMessage("Start year is required"),
  body("status").optional().isIn(["published", "draft"]),
];

export const certificationValidator = [
  body("name").trim().notEmpty().withMessage("Certification name is required"),
  body("issuingOrganization").trim().notEmpty().withMessage("Issuing organization is required"),
  body("status").optional().isIn(["published", "draft"]),
];

export const achievementValidator = [
  body("title").trim().notEmpty().withMessage("Achievement title is required"),
  body("status").optional().isIn(["published", "draft"]),
];

export const serviceValidator = [
  body("title").trim().notEmpty().withMessage("Service title is required"),
  body("status").optional().isIn(["published", "draft"]),
];

export const testimonialValidator = [
  body("personName").trim().notEmpty().withMessage("Person name is required"),
  body("review").trim().notEmpty().withMessage("Review is required"),
  body("rating").optional().isInt({ min: 1, max: 5 }),
  body("status").optional().isIn(["published", "draft"]),
];

export const socialLinkValidator = [
  body("platform").trim().notEmpty().withMessage("Platform name is required"),
  body("url").trim().notEmpty().withMessage("URL is required"),
];
