import path from "path";
import fs from "fs";
import { Profile } from "../models/Profile.js";
import { Skill } from "../models/Skill.js";
import { Project } from "../models/Project.js";
import { Experience } from "../models/Experience.js";
import { Education } from "../models/Education.js";
import { Certification } from "../models/Certification.js";
import { Achievement } from "../models/Achievement.js";
import { Service } from "../models/Service.js";
import { Testimonial } from "../models/Testimonial.js";
import { SocialLink } from "../models/SocialLink.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { Message } from "../models/Message.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { sanitizePlainText } from "../utils/sanitize.js";
import { UPLOADS_ROOT } from "../utils/fileHelper.js";
import { UploadedAsset } from "../models/UploadedAsset.js";
import { logActivity } from "../utils/activityLogger.js";
import {
  getCachedPublicPortfolio,
  setCachedPublicPortfolio,
} from "../utils/portfolioCache.js";

const getStatusFilter = (req) => {
  const isPreview = req.query.preview === "true" && Boolean(req.admin);
  return isPreview ? {} : { status: "published" };
};

export const getFullPortfolio = asyncHandler(async (req, res) => {
  const statusFilter = getStatusFilter(req);
  const isPreview = req.query.preview === "true" && Boolean(req.admin);

  if (!isPreview) {
    const cached = getCachedPublicPortfolio();
    if (cached) {
      res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
      res.setHeader("X-Cache", "HIT");
      return res.json({
        success: true,
        previewMode: false,
        data: cached,
      });
    }
  }

  const [
    profile,
    settings,
    skills,
    projects,
    experience,
    education,
    certifications,
    achievements,
    services,
    testimonials,
    socialLinks,
  ] = await Promise.all([
    Profile.findOne({ singletonKey: "main" }).lean(),
    SiteSettings.findOne({ singletonKey: "main" }).lean(),
    Skill.find({ ...statusFilter, isVisible: true }).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    Project.find(statusFilter).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    Experience.find(statusFilter).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    Education.find(statusFilter).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    Certification.find(statusFilter).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    Achievement.find(statusFilter).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    Service.find(statusFilter).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    Testimonial.find({ ...statusFilter, isVisible: true }).sort({ displayOrder: 1, createdAt: -1 }).lean(),
    SocialLink.find({ isVisible: true }).sort({ displayOrder: 1, createdAt: -1 }).lean(),
  ]);

  const payload = {
    profile,
    settings,
    skills,
    projects,
    experience,
    education,
    certifications,
    achievements,
    services,
    testimonials,
    socialLinks,
  };

  if (isPreview) {
    res.setHeader("Cache-Control", "no-store");
  } else {
    setCachedPublicPortfolio(payload);
    res.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
    res.setHeader("X-Cache", "MISS");
  }

  res.json({
    success: true,
    previewMode: isPreview,
    data: payload,
  });
});

export const getPortfolioInfo = asyncHandler(async (req, res) => {
  const [profile, settings] = await Promise.all([
    Profile.findOne({ singletonKey: "main" }).lean(),
    SiteSettings.findOne({ singletonKey: "main" }).lean(),
  ]);
  res.json({ success: true, data: { profile, settings } });
});

export const getPublicSkills = asyncHandler(async (req, res) => {
  const skills = await Skill.find({ ...getStatusFilter(req), isVisible: true })
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  res.json({ success: true, data: skills });
});

export const getPublicProjects = asyncHandler(async (req, res) => {
  const filter = { ...getStatusFilter(req) };
  if (req.query.category && req.query.category !== "All") {
    filter.category = req.query.category;
  }
  const projects = await Project.find(filter).sort({ displayOrder: 1, createdAt: -1 }).lean();
  res.json({ success: true, data: projects });
});

export const getPublicExperience = asyncHandler(async (req, res) => {
  const experience = await Experience.find(getStatusFilter(req))
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  res.json({ success: true, data: experience });
});

export const getPublicEducation = asyncHandler(async (req, res) => {
  const education = await Education.find(getStatusFilter(req))
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  res.json({ success: true, data: education });
});

export const getPublicCertifications = asyncHandler(async (req, res) => {
  const certifications = await Certification.find(getStatusFilter(req))
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  res.json({ success: true, data: certifications });
});

export const getPublicAchievements = asyncHandler(async (req, res) => {
  const achievements = await Achievement.find(getStatusFilter(req))
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  res.json({ success: true, data: achievements });
});

export const getPublicServices = asyncHandler(async (req, res) => {
  const services = await Service.find(getStatusFilter(req))
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  res.json({ success: true, data: services });
});

export const getPublicTestimonials = asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find({ ...getStatusFilter(req), isVisible: true })
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  res.json({ success: true, data: testimonials });
});

export const getPublicSocialLinks = asyncHandler(async (req, res) => {
  const links = await SocialLink.find({ isVisible: true })
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();
  res.json({ success: true, data: links });
});

export const submitContactMessage = asyncHandler(async (req, res) => {
  const name = sanitizePlainText(req.body.name);
  const email = sanitizePlainText(req.body.email).toLowerCase();
  const subject = sanitizePlainText(req.body.subject || "Portfolio Contact");
  const message = sanitizePlainText(req.body.message);

  const created = await Message.create({
    name,
    email,
    subject,
    message,
    ipAddress: req.ip || "",
    userAgent: req.get("user-agent") || "",
  });

  await logActivity({
    action: "message",
    entityType: "Message",
    entityId: created._id,
    summary: `New contact message from ${name} (${email})`,
  });

  res.status(201).json({
    success: true,
    message: "Message sent successfully! I'll get back to you soon.",
    data: {
      id: created._id,
      createdAt: created.createdAt,
    },
  });
});

export const downloadResume = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ singletonKey: "main" })
    .select("+resume.fileData")
    .lean();

  if (!profile?.resume?.fileUrl || !profile?.resume?.downloadEnabled) {
    throw new AppError("Resume is not currently available for download", 404);
  }

  const downloadName = (profile.resume.fileName || "Resume.pdf").replace(/"/g, "");
  const relativePath = profile.resume.fileUrl.replace(/^\/uploads\//, "");
  const resolved = path.resolve(UPLOADS_ROOT, relativePath);

  if (resolved.startsWith(UPLOADS_ROOT + path.sep) && fs.existsSync(resolved)) {
    return res.download(resolved, downloadName);
  }

  // Fallback to MongoDB binary buffer when ephemeral disk is cleared (e.g. Render free tier)
  let buffer = profile.resume.fileData;
  if (!buffer) {
    const asset = await UploadedAsset.findOne({ url: profile.resume.fileUrl }).lean();
    buffer = asset?.data;
  }

  if (!buffer) {
    throw new AppError(
      "Resume file is missing from server storage. Please re-upload your PDF in the Admin Dashboard.",
      404
    );
  }

  const rawBuf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer.buffer || buffer);
  res.setHeader("Content-Type", profile.resume.mimeType || "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${downloadName}"`);
  res.setHeader("Content-Length", rawBuf.length);
  return res.send(rawBuf);
});
