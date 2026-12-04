import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: 140,
      index: true,
    },
    slug: {
      type: String,
      unique: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, "Project description is required"],
      default: "",
    },
    thumbnail: {
      type: String,
      default: "",
    },
    images: {
      type: [String],
      default: [],
    },
    technologies: {
      type: [String],
      default: [],
      index: true,
    },
    githubUrl: {
      type: String,
      default: "",
      trim: true,
    },
    liveUrl: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      default: "Full Stack",
      trim: true,
      index: true,
    },
    featured: {
      type: Boolean,
      default: true,
      index: true,
    },
    startDate: {
      type: String,
      default: "",
      trim: true,
    },
    completionDate: {
      type: String,
      default: "",
      trim: true,
    },
    projectStatus: {
      type: String,
      enum: ["Completed", "In Progress", "Planned", "Archived"],
      default: "Completed",
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    status: {
      type: String,
      enum: ["published", "draft"],
      default: "published",
      index: true,
    },
  },
  { timestamps: true }
);

projectSchema.pre("validate", function (next) {
  if (!this.slug && this.title) {
    const base = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    this.slug = `${base}-${Date.now().toString(36).slice(-4)}`;
  }
  next();
});

export const Project = mongoose.model("Project", projectSchema);
