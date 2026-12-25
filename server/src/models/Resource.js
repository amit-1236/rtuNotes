import mongoose from "mongoose";

export function isResourceUrl(value) {
  if (typeof value !== "string" || !/^https?:\/\/[^/]/i.test(value) || /[\s\\\x00-\x1f]/.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password;
  } catch {
    return false;
  }
}

const resourceSchema = new mongoose.Schema({
  subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
  unit: {
    type: Number,
    enum: [1, 2, 3, 4, 5],
    validate(value) {
      return value == null || ["notes", "book"].includes(this.type);
    },
  },
  title: { type: String, required: true, trim: true, maxlength: 300 },
  type: { type: String, required: true, enum: ["notes", "book", "pyq", "syllabus", "link"], default: "notes" },
  url: { type: String, required: true, trim: true, maxlength: 4096, validate: isResourceUrl },
}, { timestamps: true, optimisticConcurrency: true });

export default mongoose.model("Resource", resourceSchema);
