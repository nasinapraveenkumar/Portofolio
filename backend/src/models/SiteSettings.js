import mongoose from "mongoose";

const sectionConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const navLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      unique: true,
      default: "main",
      index: true,
    },
    seo: {
      title: { type: String, default: "Praveen Kumar | Full Stack Developer" },
      description: {
        type: String,
        default:
          "Portfolio of Praveen Kumar — Computer Science student, Full Stack Developer, and DSA Enthusiast.",
      },
      keywords: {
        type: [String],
        default: ["Praveen Kumar", "Full Stack Developer", "React", "Node.js", "Portfolio"],
      },
      ogImage: { type: String, default: "/profile-photo.png" },
      favicon: { type: String, default: "/favicon.svg" },
      canonicalUrl: { type: String, default: "" },
      robots: { type: String, default: "index, follow" },
      twitterHandle: { type: String, default: "@praveen_nasina" },
      siteName: { type: String, default: "NPK Portfolio" },
    },
    appearance: {
      theme: { type: String, enum: ["dark", "light"], default: "dark" },
      primaryColor: { type: String, default: "#20b2a6" },
      secondaryColor: { type: String, default: "#1f2830" },
      accentColor: { type: String, default: "#f5a623" },
      fontFamily: { type: String, default: "Inter" },
      serifFont: { type: String, default: "Playfair Display" },
      backgroundStyle: {
        type: String,
        enum: ["particles", "grid", "gradient", "minimal"],
        default: "particles",
      },
      animationsEnabled: { type: Boolean, default: true },
    },
    sections: {
      type: [sectionConfigSchema],
      default: [
        { key: "hero", label: "Hero", enabled: true, order: 0 },
        { key: "about", label: "About", enabled: true, order: 1 },
        { key: "skills", label: "Skills", enabled: true, order: 2 },
        { key: "projects", label: "Projects", enabled: true, order: 3 },
        { key: "experience", label: "Experience", enabled: true, order: 4 },
        { key: "education", label: "Education", enabled: true, order: 5 },
        { key: "certifications", label: "Certifications", enabled: true, order: 6 },
        { key: "achievements", label: "Achievements", enabled: true, order: 7 },
        { key: "services", label: "Services", enabled: true, order: 8 },
        { key: "testimonials", label: "Testimonials", enabled: true, order: 9 },
        { key: "contact", label: "Contact", enabled: true, order: 10 },
      ],
    },
    navigationLinks: {
      type: [navLinkSchema],
      default: [
        { label: "About", href: "#about", enabled: true, order: 0 },
        { label: "Skills", href: "#skills", enabled: true, order: 1 },
        { label: "Projects", href: "#projects", enabled: true, order: 2 },
        { label: "Experience", href: "#experience", enabled: true, order: 3 },
        { label: "Testimonials", href: "#testimonials", enabled: true, order: 4 },
      ],
    },
    footer: {
      brandText: { type: String, default: "NPK" },
      copyrightText: {
        type: String,
        default: "Praveen Kumar · Creating Ideas into Reality",
      },
      links: {
        type: [
          {
            label: { type: String, required: true },
            href: { type: String, required: true },
          },
        ],
        default: [
          { label: "About", href: "#about" },
          { label: "Projects", href: "#projects" },
          { label: "Experience", href: "#experience" },
          { label: "Contact", href: "#contact" },
        ],
      },
    },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);
