import mongoose from "mongoose";

const educationSchema = new mongoose.Schema(
  {
    institutionName: {
      type: String,
      required: [true, "Institution name is required"],
      trim: true,
      index: true,
    },
    degree: {
      type: String,
      required: [true, "Degree is required"],
      trim: true,
    },
    branch: {
      type: String,
      default: "",
      trim: true,
    },
    startYear: {
      type: String,
      required: [true, "Start year is required"],
      trim: true,
    },
    endYear: {
      type: String,
      default: "Present",
      trim: true,
    },
    grade: {
      type: String,
      default: "",
      trim: true,
    },
    institutionLogo: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      default: "",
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

export const Education = mongoose.model("Education", educationSchema);
