import mongoose from "mongoose";

const certificationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Certification name is required"],
      trim: true,
      index: true,
    },
    issuingOrganization: {
      type: String,
      required: [true, "Issuing organization is required"],
      trim: true,
    },
    issueDate: {
      type: String,
      default: "",
      trim: true,
    },
    expirationDate: {
      type: String,
      default: "",
      trim: true,
    },
    credentialId: {
      type: String,
      default: "",
      trim: true,
    },
    certificateFile: {
      type: String,
      default: "",
    },
    certificateFileType: {
      type: String,
      enum: ["image", "pdf", ""],
      default: "",
    },
    verificationUrl: {
      type: String,
      default: "",
      trim: true,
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

export const Certification = mongoose.model("Certification", certificationSchema);
