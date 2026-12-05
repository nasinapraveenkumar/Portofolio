import mongoose from "mongoose";

const highlightSchema = new mongoose.Schema(
  {
    icon: { type: String, default: "Code2" },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const statSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const customFieldSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      unique: true,
      default: "main",
      index: true,
    },
    hero: {
      badgeText: { type: String, default: "Computer Science Student • DSA Enthusiast", trim: true },
      fullName: { type: String, default: "Praveen Kumar", trim: true },
      brandLogoText: { type: String, default: "NPK", trim: true },
      professionalTitle: { type: String, default: "Full Stack Developer", trim: true },
      headlinePrefix: { type: String, default: "Crafting", trim: true },
      headlineHighlight: { type: String, default: "digital", trim: true },
      headlineMiddle: { type: String, default: "experiences with", trim: true },
      headlineSerif: { type: String, default: "precision.", trim: true },
      animatedTexts: { type: [String], default: ["Full Stack Developer", "DSA Enthusiast", "Problem Solver"] },
      shortIntroduction: { type: String, default: "" },
      profileImage: { type: String, default: "/profile-photo.png" },
      backgroundImage: { type: String, default: "/hero-bg.jpg" },
      primaryButton: {
        text: { type: String, default: "Contact Me", trim: true },
        link: { type: String, default: "#contact", trim: true },
      },
      secondaryButton: {
        text: { type: String, default: "Download CV", trim: true },
        link: { type: String, default: "", trim: true },
        enabled: { type: Boolean, default: true },
      },
      availabilityStatus: {
        isAvailable: { type: Boolean, default: true },
        text: { type: String, default: "Available for work", trim: true },
      },
      statsBadge: {
        value: { type: String, default: "5+", trim: true },
        label: { type: String, default: "Years Exp.", trim: true },
        enabled: { type: Boolean, default: true },
      },
      showResumeButton: { type: Boolean, default: true },
      showSkillsMarquee: { type: Boolean, default: true },
    },
    about: {
      sectionTag: { type: String, default: "About Me", trim: true },
      heading: { type: String, default: "Building the future,", trim: true },
      headingAccent: { type: String, default: "one component at a time.", trim: true },
      description: { type: String, default: "" },
      profileImage: { type: String, default: "/profile-photo.png" },
      personalIntroduction: { type: String, default: "" },
      careerObjective: { type: String, default: "" },
      highlights: { type: [highlightSchema], default: [] },
      statistics: { type: [statSchema], default: [] },
      customFields: { type: [customFieldSchema], default: [] },
    },
    contact: {
      sectionTag: { type: String, default: "Get In Touch", trim: true },
      heading: { type: String, default: "Let's build", trim: true },
      headingAccent: { type: String, default: "something great.", trim: true },
      description: { type: String, default: "" },
      email: { type: String, default: "", trim: true },
      phone: { type: String, default: "", trim: true },
      location: { type: String, default: "", trim: true },
      locationUrl: { type: String, default: "", trim: true },
      availabilityTitle: { type: String, default: "Currently Available", trim: true },
      availabilityDescription: { type: String, default: "" },
      isAvailable: { type: Boolean, default: true },
    },
    resume: {
      fileUrl: { type: String, default: "" },
      fileName: { type: String, default: "" },
      fileSize: { type: Number, default: 0 },
      mimeType: { type: String, default: "" },
      fileData: { type: Buffer, select: false },
      lastUpdatedAt: { type: Date },
      downloadEnabled: { type: Boolean, default: true },
    },
    status: {
      type: String,
      enum: ["published", "draft"],
      default: "published",
    },
  },
  { timestamps: true }
);

export const Profile = mongoose.model("Profile", profileSchema);
