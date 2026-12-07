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
import { Message } from "../models/Message.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { ActivityLog } from "../models/ActivityLog.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { sanitizePlainText, sanitizeRichHtml } from "../utils/sanitize.js";
import { deleteUploadedFile } from "../utils/fileHelper.js";
import { logActivity } from "../utils/activityLogger.js";
import { invalidatePortfolioCache } from "../utils/portfolioCache.js";

const computeProfileCompletion = async () => {
  const [profile, skillsCount, projectsCount, expCount, eduCount, socialCount] = await Promise.all([
    Profile.findOne({ singletonKey: "main" }).lean(),
    Skill.countDocuments(),
    Project.countDocuments(),
    Experience.countDocuments(),
    Education.countDocuments(),
    SocialLink.countDocuments(),
  ]);

  const checks = [
    { key: "hero", label: "Hero identity & headline", completed: Boolean(profile?.hero?.fullName && profile?.hero?.shortIntroduction) },
    { key: "heroImage", label: "Profile photo uploaded", completed: Boolean(profile?.hero?.profileImage) },
    { key: "about", label: "About description & objective", completed: Boolean(profile?.about?.description && profile?.about?.careerObjective) },
    { key: "skills", label: "At least 3 skills added", completed: skillsCount >= 3 },
    { key: "projects", label: "At least 1 project added", completed: projectsCount >= 1 },
    { key: "experience", label: "Experience entries added", completed: expCount >= 1 },
    { key: "education", label: "Education details added", completed: eduCount >= 1 },
    { key: "contact", label: "Contact email & location set", completed: Boolean(profile?.contact?.email && profile?.contact?.location) },
    { key: "social", label: "Social media links added", completed: socialCount >= 1 },
    { key: "resume", label: "Resume PDF uploaded", completed: Boolean(profile?.resume?.fileUrl) },
  ];

  const completedCount = checks.filter((c) => c.completed).length;
  const percentage = Math.round((completedCount / checks.length) * 100);

  return { percentage, completedCount, totalChecks: checks.length, checks };
};

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalProjects,
    publishedProjects,
    draftProjects,
    totalSkills,
    publishedSkills,
    draftSkills,
    totalExperience,
    publishedExperience,
    draftExperience,
    totalEducation,
    publishedEducation,
    draftEducation,
    totalCertifications,
    publishedCertifications,
    draftCertifications,
    totalAchievements,
    publishedAchievements,
    draftAchievements,
    totalServices,
    publishedServices,
    draftServices,
    totalTestimonials,
    publishedTestimonials,
    draftTestimonials,
    totalSocialLinks,
    totalMessages,
    unreadMessages,
    recentActivities,
    profileCompletion,
  ] = await Promise.all([
    Project.countDocuments(),
    Project.countDocuments({ status: "published" }),
    Project.countDocuments({ status: "draft" }),
    Skill.countDocuments(),
    Skill.countDocuments({ status: "published" }),
    Skill.countDocuments({ status: "draft" }),
    Experience.countDocuments(),
    Experience.countDocuments({ status: "published" }),
    Experience.countDocuments({ status: "draft" }),
    Education.countDocuments(),
    Education.countDocuments({ status: "published" }),
    Education.countDocuments({ status: "draft" }),
    Certification.countDocuments(),
    Certification.countDocuments({ status: "published" }),
    Certification.countDocuments({ status: "draft" }),
    Achievement.countDocuments(),
    Achievement.countDocuments({ status: "published" }),
    Achievement.countDocuments({ status: "draft" }),
    Service.countDocuments(),
    Service.countDocuments({ status: "published" }),
    Service.countDocuments({ status: "draft" }),
    Testimonial.countDocuments(),
    Testimonial.countDocuments({ status: "published" }),
    Testimonial.countDocuments({ status: "draft" }),
    SocialLink.countDocuments(),
    Message.countDocuments(),
    Message.countDocuments({ status: "unread" }),
    ActivityLog.find().sort({ createdAt: -1 }).limit(15).lean(),
    computeProfileCompletion(),
  ]);

  const publishedContent =
    publishedProjects +
    publishedSkills +
    publishedExperience +
    publishedEducation +
    publishedCertifications +
    publishedAchievements +
    publishedServices +
    publishedTestimonials;

  const draftContent =
    draftProjects +
    draftSkills +
    draftExperience +
    draftEducation +
    draftCertifications +
    draftAchievements +
    draftServices +
    draftTestimonials;

  res.json({
    success: true,
    data: {
      counts: {
        totalProjects,
        totalSkills,
        totalExperience,
        totalEducation,
        totalCertifications,
        totalAchievements,
        totalServices,
        totalTestimonials,
        totalSocialLinks,
        totalMessages,
        unreadMessages,
        publishedContent,
        draftContent,
      },
      profileCompletion,
      recentActivities,
    },
  });
});

export const getProfile = asyncHandler(async (req, res) => {
  let profile = await Profile.findOne({ singletonKey: "main" });
  if (!profile) {
    profile = await Profile.create({ singletonKey: "main" });
  }
  res.json({ success: true, data: profile });
});

export const updateProfile = asyncHandler(async (req, res) => {
  let existing = await Profile.findOne({ singletonKey: "main" });
  if (!existing) {
    existing = await Profile.create({ singletonKey: "main" });
  }

  const updateData = {};

  if (req.body.hero) {
    const h = req.body.hero;
    if (existing.hero?.profileImage && h.profileImage !== undefined && h.profileImage !== existing.hero.profileImage) {
      await deleteUploadedFile(existing.hero.profileImage);
    }
    if (existing.hero?.backgroundImage && h.backgroundImage !== undefined && h.backgroundImage !== existing.hero.backgroundImage) {
      await deleteUploadedFile(existing.hero.backgroundImage);
    }

    updateData.hero = {
      ...existing.hero.toObject(),
      ...(h.badgeText !== undefined && { badgeText: sanitizePlainText(h.badgeText) }),
      ...(h.fullName !== undefined && { fullName: sanitizePlainText(h.fullName) }),
      ...(h.brandLogoText !== undefined && { brandLogoText: sanitizePlainText(h.brandLogoText) }),
      ...(h.professionalTitle !== undefined && { professionalTitle: sanitizePlainText(h.professionalTitle) }),
      ...(h.headlinePrefix !== undefined && { headlinePrefix: sanitizePlainText(h.headlinePrefix) }),
      ...(h.headlineHighlight !== undefined && { headlineHighlight: sanitizePlainText(h.headlineHighlight) }),
      ...(h.headlineMiddle !== undefined && { headlineMiddle: sanitizePlainText(h.headlineMiddle) }),
      ...(h.headlineSerif !== undefined && { headlineSerif: sanitizePlainText(h.headlineSerif) }),
      ...(Array.isArray(h.animatedTexts) && { animatedTexts: h.animatedTexts.map((t) => sanitizePlainText(t)).filter(Boolean) }),
      ...(h.shortIntroduction !== undefined && { shortIntroduction: sanitizeRichHtml(h.shortIntroduction) }),
      ...(h.profileImage !== undefined && { profileImage: sanitizePlainText(h.profileImage) }),
      ...(h.backgroundImage !== undefined && { backgroundImage: sanitizePlainText(h.backgroundImage) }),
      ...(h.primaryButton && {
        primaryButton: {
          text: sanitizePlainText(h.primaryButton.text ?? existing.hero.primaryButton.text),
          link: sanitizePlainText(h.primaryButton.link ?? existing.hero.primaryButton.link),
        },
      }),
      ...(h.secondaryButton && {
        secondaryButton: {
          text: sanitizePlainText(h.secondaryButton.text ?? existing.hero.secondaryButton.text),
          link: sanitizePlainText(h.secondaryButton.link ?? existing.hero.secondaryButton.link),
          enabled: h.secondaryButton.enabled ?? existing.hero.secondaryButton.enabled,
        },
      }),
      ...(h.availabilityStatus && {
        availabilityStatus: {
          isAvailable: h.availabilityStatus.isAvailable ?? existing.hero.availabilityStatus.isAvailable,
          text: sanitizePlainText(h.availabilityStatus.text ?? existing.hero.availabilityStatus.text),
        },
      }),
      ...(h.statsBadge && {
        statsBadge: {
          value: sanitizePlainText(h.statsBadge.value ?? existing.hero.statsBadge.value),
          label: sanitizePlainText(h.statsBadge.label ?? existing.hero.statsBadge.label),
          enabled: h.statsBadge.enabled ?? existing.hero.statsBadge.enabled,
        },
      }),
      ...(h.showResumeButton !== undefined && { showResumeButton: Boolean(h.showResumeButton) }),
      ...(h.showSkillsMarquee !== undefined && { showSkillsMarquee: Boolean(h.showSkillsMarquee) }),
    };
  }

  if (req.body.about) {
    const a = req.body.about;
    if (existing.about?.profileImage && a.profileImage !== undefined && a.profileImage !== existing.about.profileImage) {
      await deleteUploadedFile(existing.about.profileImage);
    }

    updateData.about = {
      ...existing.about.toObject(),
      ...(a.sectionTag !== undefined && { sectionTag: sanitizePlainText(a.sectionTag) }),
      ...(a.heading !== undefined && { heading: sanitizePlainText(a.heading) }),
      ...(a.headingAccent !== undefined && { headingAccent: sanitizePlainText(a.headingAccent) }),
      ...(a.description !== undefined && { description: sanitizeRichHtml(a.description) }),
      ...(a.profileImage !== undefined && { profileImage: sanitizePlainText(a.profileImage) }),
      ...(a.personalIntroduction !== undefined && { personalIntroduction: sanitizeRichHtml(a.personalIntroduction) }),
      ...(a.careerObjective !== undefined && { careerObjective: sanitizePlainText(a.careerObjective) }),
      ...(Array.isArray(a.highlights) && {
        highlights: a.highlights.map((item) => ({
          icon: sanitizePlainText(item.icon || "Code2"),
          title: sanitizePlainText(item.title || ""),
          description: sanitizePlainText(item.description || ""),
        })),
      }),
      ...(Array.isArray(a.statistics) && {
        statistics: a.statistics.map((item) => ({
          label: sanitizePlainText(item.label || ""),
          value: sanitizePlainText(item.value || ""),
        })),
      }),
      ...(Array.isArray(a.customFields) && {
        customFields: a.customFields.map((item) => ({
          label: sanitizePlainText(item.label || ""),
          value: sanitizePlainText(item.value || ""),
        })),
      }),
    };
  }

  if (req.body.contact) {
    const c = req.body.contact;
    updateData.contact = {
      ...existing.contact.toObject(),
      ...(c.sectionTag !== undefined && { sectionTag: sanitizePlainText(c.sectionTag) }),
      ...(c.heading !== undefined && { heading: sanitizePlainText(c.heading) }),
      ...(c.headingAccent !== undefined && { headingAccent: sanitizePlainText(c.headingAccent) }),
      ...(c.description !== undefined && { description: sanitizePlainText(c.description) }),
      ...(c.email !== undefined && { email: sanitizePlainText(c.email) }),
      ...(c.phone !== undefined && { phone: sanitizePlainText(c.phone) }),
      ...(c.location !== undefined && { location: sanitizePlainText(c.location) }),
      ...(c.locationUrl !== undefined && { locationUrl: sanitizePlainText(c.locationUrl) }),
      ...(c.availabilityTitle !== undefined && { availabilityTitle: sanitizePlainText(c.availabilityTitle) }),
      ...(c.availabilityDescription !== undefined && { availabilityDescription: sanitizePlainText(c.availabilityDescription) }),
      ...(c.isAvailable !== undefined && { isAvailable: Boolean(c.isAvailable) }),
    };
  }

  if (req.body.resume) {
    const r = req.body.resume;
    updateData.resume = {
      ...existing.resume.toObject(),
      ...(r.downloadEnabled !== undefined && { downloadEnabled: Boolean(r.downloadEnabled) }),
    };
  }

  if (req.body.status && ["published", "draft"].includes(req.body.status)) {
    updateData.status = req.body.status;
  }

  const updated = await Profile.findOneAndUpdate(
    { singletonKey: "main" },
    { $set: updateData },
    { new: true, runValidators: true }
  );
  invalidatePortfolioCache();

  await logActivity({
    action: "update",
    entityType: "Profile",
    entityId: updated._id,
    summary: `Updated profile (${Object.keys(updateData).join(", ")})`,
    adminId: req.admin._id,
  });

  res.json({
    success: true,
    message: "Profile updated successfully",
    data: updated,
  });
});

export const getSiteSettings = asyncHandler(async (req, res) => {
  let settings = await SiteSettings.findOne({ singletonKey: "main" });
  if (!settings) {
    settings = await SiteSettings.create({ singletonKey: "main" });
  }
  res.json({ success: true, data: settings });
});

export const updateSiteSettings = asyncHandler(async (req, res) => {
  let existing = await SiteSettings.findOne({ singletonKey: "main" });
  if (!existing) {
    existing = await SiteSettings.create({ singletonKey: "main" });
  }

  const updateData = {};

  if (req.body.seo) {
    const s = req.body.seo;
    if (existing.seo?.ogImage && s.ogImage !== undefined && s.ogImage !== existing.seo.ogImage) {
      await deleteUploadedFile(existing.seo.ogImage);
    }
    if (existing.seo?.favicon && s.favicon !== undefined && s.favicon !== existing.seo.favicon) {
      await deleteUploadedFile(existing.seo.favicon);
    }

    updateData.seo = {
      ...existing.seo.toObject(),
      ...(s.title !== undefined && { title: sanitizePlainText(s.title) }),
      ...(s.description !== undefined && { description: sanitizePlainText(s.description) }),
      ...(Array.isArray(s.keywords) && { keywords: s.keywords.map((k) => sanitizePlainText(k)).filter(Boolean) }),
      ...(s.ogImage !== undefined && { ogImage: sanitizePlainText(s.ogImage) }),
      ...(s.favicon !== undefined && { favicon: sanitizePlainText(s.favicon) }),
      ...(s.canonicalUrl !== undefined && { canonicalUrl: sanitizePlainText(s.canonicalUrl) }),
      ...(s.robots !== undefined && { robots: sanitizePlainText(s.robots) }),
      ...(s.twitterHandle !== undefined && { twitterHandle: sanitizePlainText(s.twitterHandle) }),
      ...(s.siteName !== undefined && { siteName: sanitizePlainText(s.siteName) }),
    };
  }

  if (req.body.appearance) {
    const ap = req.body.appearance;
    updateData.appearance = {
      ...existing.appearance.toObject(),
      ...(ap.theme !== undefined && { theme: ap.theme }),
      ...(ap.primaryColor !== undefined && { primaryColor: sanitizePlainText(ap.primaryColor) }),
      ...(ap.secondaryColor !== undefined && { secondaryColor: sanitizePlainText(ap.secondaryColor) }),
      ...(ap.accentColor !== undefined && { accentColor: sanitizePlainText(ap.accentColor) }),
      ...(ap.fontFamily !== undefined && { fontFamily: sanitizePlainText(ap.fontFamily) }),
      ...(ap.serifFont !== undefined && { serifFont: sanitizePlainText(ap.serifFont) }),
      ...(ap.backgroundStyle !== undefined && { backgroundStyle: ap.backgroundStyle }),
      ...(ap.animationsEnabled !== undefined && { animationsEnabled: Boolean(ap.animationsEnabled) }),
    };
  }

  if (Array.isArray(req.body.sections)) {
    updateData.sections = req.body.sections.map((sec, idx) => ({
      key: sanitizePlainText(sec.key),
      label: sanitizePlainText(sec.label),
      enabled: Boolean(sec.enabled),
      order: typeof sec.order === "number" ? sec.order : idx,
    }));
  }

  if (Array.isArray(req.body.navigationLinks)) {
    updateData.navigationLinks = req.body.navigationLinks.map((link, idx) => ({
      label: sanitizePlainText(link.label),
      href: sanitizePlainText(link.href),
      enabled: link.enabled !== undefined ? Boolean(link.enabled) : true,
      order: typeof link.order === "number" ? link.order : idx,
    }));
  }

  if (req.body.footer) {
    const f = req.body.footer;
    updateData.footer = {
      ...existing.footer.toObject(),
      ...(f.brandText !== undefined && { brandText: sanitizePlainText(f.brandText) }),
      ...(f.copyrightText !== undefined && { copyrightText: sanitizePlainText(f.copyrightText) }),
      ...(Array.isArray(f.links) && {
        links: f.links.map((l) => ({
          label: sanitizePlainText(l.label),
          href: sanitizePlainText(l.href),
        })),
      }),
    };
  }

  const updated = await SiteSettings.findOneAndUpdate(
    { singletonKey: "main" },
    { $set: updateData },
    { new: true, runValidators: true }
  );
  invalidatePortfolioCache();

  await logActivity({
    action: "settings",
    entityType: "SiteSettings",
    entityId: updated._id,
    summary: `Updated site settings (${Object.keys(updateData).join(", ")})`,
    adminId: req.admin._id,
  });

  res.json({
    success: true,
    message: "Site settings saved successfully",
    data: updated,
  });
});

export const reorderSections = asyncHandler(async (req, res) => {
  const { sections } = req.body;
  if (!Array.isArray(sections)) {
    throw new AppError("sections array is required", 400);
  }

  const normalized = sections.map((sec, idx) => ({
    key: sanitizePlainText(sec.key),
    label: sanitizePlainText(sec.label),
    enabled: Boolean(sec.enabled),
    order: idx,
  }));

  const updated = await SiteSettings.findOneAndUpdate(
    { singletonKey: "main" },
    { $set: { sections: normalized } },
    { new: true }
  );
  invalidatePortfolioCache();

  await logActivity({
    action: "reorder",
    entityType: "Sections",
    summary: "Updated portfolio section order and visibility",
    adminId: req.admin._id,
  });

  res.json({
    success: true,
    message: "Section order and visibility updated",
    data: updated,
  });
});
