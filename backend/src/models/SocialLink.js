import mongoose from "mongoose";

const socialLinkSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: [true, "Platform name is required"],
      trim: true,
      index: true,
    },
    label: {
      type: String,
      default: "",
      trim: true,
    },
    url: {
      type: String,
      required: [true, "URL is required"],
      trim: true,
    },
    icon: {
      type: String,
      default: "Globe",
      trim: true,
    },
    showInHero: {
      type: Boolean,
      default: true,
    },
    showInFooter: {
      type: Boolean,
      default: true,
    },
    showInContact: {
      type: Boolean,
      default: true,
    },
    isVisible: {
      type: Boolean,
      default: true,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
  },
  { timestamps: true }
);

export const SocialLink = mongoose.model("SocialLink", socialLinkSchema);
