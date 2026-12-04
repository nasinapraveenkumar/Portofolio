import { Skill } from "../models/Skill.js";
import { Project } from "../models/Project.js";
import { Experience } from "../models/Experience.js";
import { Education } from "../models/Education.js";
import { Certification } from "../models/Certification.js";
import { Achievement } from "../models/Achievement.js";
import { Service } from "../models/Service.js";
import { Testimonial } from "../models/Testimonial.js";
import { SocialLink } from "../models/SocialLink.js";
import { sanitizePlainText, sanitizeRichHtml } from "../utils/sanitize.js";

const cleanStringArray = (arr) =>
  Array.isArray(arr)
    ? arr.map((item) => sanitizePlainText(String(item))).filter(Boolean)
    : [];

export const RESOURCE_CONFIGS = {
  skills: {
    model: Skill,
    label: "Skill",
    searchFields: ["name", "category", "description"],
    filterFields: ["category", "status", "experienceLevel", "isVisible"],
    fileFields: [],
    hasStatus: true,
    sanitizePayload: (body) => ({
      ...(body.name !== undefined && { name: sanitizePlainText(body.name) }),
      ...(body.category !== undefined && { category: sanitizePlainText(body.category) || "General" }),
      ...(body.icon !== undefined && { icon: sanitizePlainText(body.icon) }),
      ...(body.proficiency !== undefined && { proficiency: Math.min(100, Math.max(0, Number(body.proficiency) || 0)) }),
      ...(body.experienceLevel !== undefined && { experienceLevel: body.experienceLevel }),
      ...(body.description !== undefined && { description: sanitizePlainText(body.description) }),
      ...(body.displayOrder !== undefined && { displayOrder: Number(body.displayOrder) || 0 }),
      ...(body.isVisible !== undefined && { isVisible: Boolean(body.isVisible) }),
      ...(body.showInMarquee !== undefined && { showInMarquee: Boolean(body.showInMarquee) }),
      ...(body.status !== undefined && { status: body.status }),
    }),
  },

  projects: {
    model: Project,
    label: "Project",
    searchFields: ["title", "description", "category", "technologies"],
    filterFields: ["category", "status", "featured", "projectStatus"],
    fileFields: ["thumbnail", "images"],
    hasStatus: true,
    sanitizePayload: (body) => ({
      ...(body.title !== undefined && { title: sanitizePlainText(body.title) }),
      ...(body.description !== undefined && { description: sanitizeRichHtml(body.description) }),
      ...(body.thumbnail !== undefined && { thumbnail: sanitizePlainText(body.thumbnail) }),
      ...(body.images !== undefined && { images: cleanStringArray(body.images) }),
      ...(body.technologies !== undefined && { technologies: cleanStringArray(body.technologies) }),
      ...(body.githubUrl !== undefined && { githubUrl: sanitizePlainText(body.githubUrl) }),
      ...(body.liveUrl !== undefined && { liveUrl: sanitizePlainText(body.liveUrl) }),
      ...(body.category !== undefined && { category: sanitizePlainText(body.category) || "Web Application" }),
      ...(body.featured !== undefined && { featured: Boolean(body.featured) }),
      ...(body.startDate !== undefined && { startDate: sanitizePlainText(body.startDate) }),
      ...(body.completionDate !== undefined && { completionDate: sanitizePlainText(body.completionDate) }),
      ...(body.projectStatus !== undefined && { projectStatus: body.projectStatus }),
      ...(body.displayOrder !== undefined && { displayOrder: Number(body.displayOrder) || 0 }),
      ...(body.status !== undefined && { status: body.status }),
    }),
  },

  experience: {
    model: Experience,
    label: "Experience",
    searchFields: ["companyName", "position", "location", "description", "technologies"],
    filterFields: ["employmentType", "status", "currentlyWorking"],
    fileFields: ["companyLogo"],
    hasStatus: true,
    sanitizePayload: (body) => ({
      ...(body.companyName !== undefined && { companyName: sanitizePlainText(body.companyName) }),
      ...(body.position !== undefined && { position: sanitizePlainText(body.position) }),
      ...(body.employmentType !== undefined && { employmentType: body.employmentType }),
      ...(body.companyLogo !== undefined && { companyLogo: sanitizePlainText(body.companyLogo) }),
      ...(body.location !== undefined && { location: sanitizePlainText(body.location) }),
      ...(body.startDate !== undefined && { startDate: sanitizePlainText(body.startDate) }),
      ...(body.endDate !== undefined && { endDate: sanitizePlainText(body.endDate) }),
      ...(body.currentlyWorking !== undefined && { currentlyWorking: Boolean(body.currentlyWorking) }),
      ...(body.description !== undefined && { description: sanitizeRichHtml(body.description) }),
      ...(body.responsibilities !== undefined && { responsibilities: cleanStringArray(body.responsibilities) }),
      ...(body.technologies !== undefined && { technologies: cleanStringArray(body.technologies) }),
      ...(body.displayOrder !== undefined && { displayOrder: Number(body.displayOrder) || 0 }),
      ...(body.status !== undefined && { status: body.status }),
    }),
  },

  education: {
    model: Education,
    label: "Education",
    searchFields: ["institutionName", "degree", "branch", "description"],
    filterFields: ["status"],
    fileFields: ["institutionLogo"],
    hasStatus: true,
    sanitizePayload: (body) => ({
      ...(body.institutionName !== undefined && { institutionName: sanitizePlainText(body.institutionName) }),
      ...(body.degree !== undefined && { degree: sanitizePlainText(body.degree) }),
      ...(body.branch !== undefined && { branch: sanitizePlainText(body.branch) }),
      ...(body.startYear !== undefined && { startYear: sanitizePlainText(body.startYear) }),
      ...(body.endYear !== undefined && { endYear: sanitizePlainText(body.endYear) }),
      ...(body.grade !== undefined && { grade: sanitizePlainText(body.grade) }),
      ...(body.institutionLogo !== undefined && { institutionLogo: sanitizePlainText(body.institutionLogo) }),
      ...(body.description !== undefined && { description: sanitizeRichHtml(body.description) }),
      ...(body.displayOrder !== undefined && { displayOrder: Number(body.displayOrder) || 0 }),
      ...(body.status !== undefined && { status: body.status }),
    }),
  },

  certifications: {
    model: Certification,
    label: "Certification",
    searchFields: ["name", "issuingOrganization", "credentialId"],
    filterFields: ["status"],
    fileFields: ["certificateFile"],
    hasStatus: true,
    sanitizePayload: (body) => ({
      ...(body.name !== undefined && { name: sanitizePlainText(body.name) }),
      ...(body.issuingOrganization !== undefined && { issuingOrganization: sanitizePlainText(body.issuingOrganization) }),
      ...(body.issueDate !== undefined && { issueDate: sanitizePlainText(body.issueDate) }),
      ...(body.expirationDate !== undefined && { expirationDate: sanitizePlainText(body.expirationDate) }),
      ...(body.credentialId !== undefined && { credentialId: sanitizePlainText(body.credentialId) }),
      ...(body.certificateFile !== undefined && { certificateFile: sanitizePlainText(body.certificateFile) }),
      ...(body.certificateFileType !== undefined && { certificateFileType: body.certificateFileType }),
      ...(body.verificationUrl !== undefined && { verificationUrl: sanitizePlainText(body.verificationUrl) }),
      ...(body.displayOrder !== undefined && { displayOrder: Number(body.displayOrder) || 0 }),
      ...(body.status !== undefined && { status: body.status }),
    }),
  },

  achievements: {
    model: Achievement,
    label: "Achievement",
    searchFields: ["title", "description", "eventName", "organization"],
    filterFields: ["status"],
    fileFields: ["image", "certificate"],
    hasStatus: true,
    sanitizePayload: (body) => ({
      ...(body.title !== undefined && { title: sanitizePlainText(body.title) }),
      ...(body.description !== undefined && { description: sanitizeRichHtml(body.description) }),
      ...(body.eventName !== undefined && { eventName: sanitizePlainText(body.eventName) }),
      ...(body.organization !== undefined && { organization: sanitizePlainText(body.organization) }),
      ...(body.date !== undefined && { date: sanitizePlainText(body.date) }),
      ...(body.image !== undefined && { image: sanitizePlainText(body.image) }),
      ...(body.certificate !== undefined && { certificate: sanitizePlainText(body.certificate) }),
      ...(body.externalUrl !== undefined && { externalUrl: sanitizePlainText(body.externalUrl) }),
      ...(body.displayOrder !== undefined && { displayOrder: Number(body.displayOrder) || 0 }),
      ...(body.status !== undefined && { status: body.status }),
    }),
  },

  services: {
    model: Service,
    label: "Service",
    searchFields: ["title", "description"],
    filterFields: ["status"],
    fileFields: [],
    hasStatus: true,
    sanitizePayload: (body) => ({
      ...(body.title !== undefined && { title: sanitizePlainText(body.title) }),
      ...(body.description !== undefined && { description: sanitizeRichHtml(body.description) }),
      ...(body.icon !== undefined && { icon: sanitizePlainText(body.icon) }),
      ...(body.features !== undefined && { features: cleanStringArray(body.features) }),
      ...(body.displayOrder !== undefined && { displayOrder: Number(body.displayOrder) || 0 }),
      ...(body.status !== undefined && { status: body.status }),
    }),
  },

  testimonials: {
    model: Testimonial,
    label: "Testimonial",
    searchFields: ["personName", "designation", "company", "review"],
    filterFields: ["status", "isVisible"],
    fileFields: ["profileImage"],
    hasStatus: true,
    sanitizePayload: (body) => ({
      ...(body.personName !== undefined && { personName: sanitizePlainText(body.personName) }),
      ...(body.designation !== undefined && { designation: sanitizePlainText(body.designation) }),
      ...(body.company !== undefined && { company: sanitizePlainText(body.company) }),
      ...(body.profileImage !== undefined && { profileImage: sanitizePlainText(body.profileImage) }),
      ...(body.review !== undefined && { review: sanitizePlainText(body.review) }),
      ...(body.rating !== undefined && { rating: Math.min(5, Math.max(1, Number(body.rating) || 5)) }),
      ...(body.isVisible !== undefined && { isVisible: Boolean(body.isVisible) }),
      ...(body.displayOrder !== undefined && { displayOrder: Number(body.displayOrder) || 0 }),
      ...(body.status !== undefined && { status: body.status }),
    }),
  },

  "social-links": {
    model: SocialLink,
    label: "Social Link",
    searchFields: ["platform", "label", "url"],
    filterFields: ["isVisible"],
    fileFields: [],
    hasStatus: false,
    sanitizePayload: (body) => ({
      ...(body.platform !== undefined && { platform: sanitizePlainText(body.platform) }),
      ...(body.label !== undefined && { label: sanitizePlainText(body.label) }),
      ...(body.url !== undefined && { url: sanitizePlainText(body.url) }),
      ...(body.icon !== undefined && { icon: sanitizePlainText(body.icon) }),
      ...(body.showInHero !== undefined && { showInHero: Boolean(body.showInHero) }),
      ...(body.showInFooter !== undefined && { showInFooter: Boolean(body.showInFooter) }),
      ...(body.showInContact !== undefined && { showInContact: Boolean(body.showInContact) }),
      ...(body.isVisible !== undefined && { isVisible: Boolean(body.isVisible) }),
      ...(body.displayOrder !== undefined && { displayOrder: Number(body.displayOrder) || 0 }),
    }),
  },
};
