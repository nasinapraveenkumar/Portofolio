import fs from "fs";
import { Profile } from "../models/Profile.js";
import { Skill } from "../models/Skill.js";
import { Project } from "../models/Project.js";
import { Experience } from "../models/Experience.js";
import { Education } from "../models/Education.js";
import { Certification } from "../models/Certification.js";
import { Achievement } from "../models/Achievement.js";
import { SocialLink } from "../models/SocialLink.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sanitizePlainText, sanitizeRichHtml } from "../utils/sanitize.js";
import { deleteUploadedFile, persistUploadedAsset } from "../utils/fileHelper.js";
import { logActivity } from "../utils/activityLogger.js";
import { RESOURCE_CONFIGS } from "../services/resourceConfig.js";
import { extractTextFromBuffer, parseResumeText } from "../services/resumeParserService.js";
import { invalidatePortfolioCache } from "../utils/portfolioCache.js";

export const parseUploadedResume = asyncHandler(async (req, res) => {
  let rawText = "";
  let uploadedFileMeta = null;

  if (req.file) {
    const buffer = await fs.promises.readFile(req.file.path);
    rawText = await extractTextFromBuffer(
      buffer,
      req.file.mimetype,
      req.file.originalname
    );

    if (req.file.mimetype === "application/pdf") {
      const pdfUrl = `/uploads/documents/${req.file.filename}`;
      await persistUploadedAsset({
        url: pdfUrl,
        filePath: req.file.path,
        fileName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
      });
      uploadedFileMeta = {
        fileUrl: pdfUrl,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
      };
    } else {
      // Remove temporary non-PDF text file after reading
      await fs.promises.unlink(req.file.path).catch(() => {});
    }
  } else if (req.body.rawText && typeof req.body.rawText === "string") {
    rawText = req.body.rawText;
  } else {
    throw new AppError("Please upload a resume (PDF or TXT) or paste resume text.", 400);
  }

  if (!rawText || rawText.trim().length < 15) {
    if (uploadedFileMeta?.fileUrl) {
      await deleteUploadedFile(uploadedFileMeta.fileUrl);
    }
    throw new AppError(
      "Could not extract readable text from this resume. Try a text-based PDF, TXT file, or paste the resume text directly.",
      400
    );
  }

  const parsed = parseResumeText(rawText);

  res.json({
    success: true,
    message: "Resume parsed successfully. Review and edit fields before applying.",
    data: {
      ...parsed,
      uploadedFileMeta,
    },
  });
});

export const applyReviewedResumeImport = asyncHandler(async (req, res) => {
  const {
    applySections = {},
    importModes = {},
    profile: incomingProfile,
    socialLinks = [],
    skills = [],
    projects = [],
    experience = [],
    education = [],
    certifications = [],
    achievements = [],
    setAsActiveResume = false,
    uploadedFileMeta = null,
  } = req.body;

  const summaryCounts = {};

  // 1. Update Profile (Hero, About, Contact, and optionally active Resume PDF)
  if (applySections.profile || (setAsActiveResume && uploadedFileMeta?.fileUrl)) {
    let existing = await Profile.findOne({ singletonKey: "main" });
    if (!existing) existing = await Profile.create({ singletonKey: "main" });

    if (applySections.profile && incomingProfile) {
      if (incomingProfile.fullName) {
        existing.hero.fullName = sanitizePlainText(incomingProfile.fullName);
      }
      if (incomingProfile.professionalTitle) {
        existing.hero.professionalTitle = sanitizePlainText(incomingProfile.professionalTitle);
        existing.hero.badgeText = sanitizePlainText(incomingProfile.professionalTitle);
      }
      if (incomingProfile.shortIntroduction) {
        existing.hero.shortIntroduction = sanitizeRichHtml(incomingProfile.shortIntroduction);
      }
      if (incomingProfile.careerObjective) {
        existing.about.careerObjective = sanitizePlainText(incomingProfile.careerObjective);
      }
      if (incomingProfile.email) {
        existing.contact.email = sanitizePlainText(incomingProfile.email).toLowerCase();
      }
      if (incomingProfile.phone) {
        existing.contact.phone = sanitizePlainText(incomingProfile.phone);
      }
      if (incomingProfile.location) {
        existing.contact.location = sanitizePlainText(incomingProfile.location);
      }
      summaryCounts.profileUpdated = true;
    }

    if (setAsActiveResume && uploadedFileMeta?.fileUrl) {
      if (existing.resume?.fileUrl && existing.resume.fileUrl !== uploadedFileMeta.fileUrl) {
        await deleteUploadedFile(existing.resume.fileUrl);
      }
      existing.resume = {
        fileUrl: sanitizePlainText(uploadedFileMeta.fileUrl),
        fileName: sanitizePlainText(uploadedFileMeta.fileName || "Resume.pdf"),
        fileSize: Number(uploadedFileMeta.fileSize) || 0,
        mimeType: sanitizePlainText(uploadedFileMeta.mimeType || "application/pdf"),
        lastUpdatedAt: new Date(),
        downloadEnabled: true,
      };
      summaryCounts.resumeUpdated = true;
    }

    await existing.save();
  }

  // Helper for merging or replacing collection resources cleanly
  const importCollection = async (key, items, dedupeField) => {
    if (!applySections[key] || !Array.isArray(items) || items.length === 0) return;

    const config = RESOURCE_CONFIGS[key];
    const Model = config.model;
    const mode = importModes[key] === "replace" ? "replace" : "merge";

    if (mode === "replace") {
      await Model.deleteMany({});
    }

    let baseOrder = await Model.countDocuments();
    let inserted = 0;

    for (const rawItem of items) {
      const sanitized = config.sanitizePayload(rawItem);
      if (dedupeField && sanitized[dedupeField] && mode === "merge") {
        const regex = new RegExp(
          `^${String(sanitized[dedupeField]).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          "i"
        );
        const dup = await Model.findOne({ [dedupeField]: regex });
        if (dup) continue;
      }
      sanitized.displayOrder = baseOrder++;
      await Model.create(sanitized);
      inserted++;
    }

    summaryCounts[key] = inserted;
  };

  await importCollection("social-links", socialLinks, "platform");
  await importCollection("skills", skills, "name");
  await importCollection("projects", projects, "title");
  await importCollection("experience", experience, null);
  await importCollection("education", education, null);
  await importCollection("certifications", certifications, "name");
  await importCollection("achievements", achievements, "title");
  invalidatePortfolioCache();

  await logActivity({
    action: "create",
    entityType: "ResumeImport",
    summary: `Imported reviewed resume fields (${Object.keys(summaryCounts).join(", ") || "none"})`,
    adminId: req.admin._id,
  });

  res.json({
    success: true,
    message: "Reviewed resume details applied to your portfolio!",
    data: summaryCounts,
  });
});
