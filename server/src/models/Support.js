import mongoose from "mongoose";
import { isResourceUrl } from "./Resource.js";

export const supportFields = {
  contact: ["name", "email", "subject", "message"],
  request: ["name", "email", "subject", "message", "university", "branch", "semester", "resourceType"],
  report: ["email", "message", "issueType", "resourceId", "resourceUrl"],
};

function named() { return this.type !== "report"; }
function request() { return this.type === "request"; }
function report() { return this.type === "report"; }
const text = (maxlength, required) => ({ type: String, trim: true, maxlength, required });

const supportSchema = new mongoose.Schema({
  type: { type: String, required: true, enum: Object.keys(supportFields) },
  name: text(100, named),
  email: { ...text(254, named), match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  subject: text(160, named),
  message: text(3000, true),
  university: text(120, request),
  branch: text(80, request),
  semester: { type: Number, min: 1, max: 8, required: request, validate: Number.isInteger },
  resourceType: { type: String, enum: ["Notes", "PYQ", "Syllabus"], required: request },
  issueType: {
    type: String,
    enum: ["Broken link", "PDF won't open", "Incorrect notes", "Wrong semester or subject",
      "Website bug", "Copyright complaint", "Other"],
    required: report,
  },
  resourceId: { type: String, match: /^[a-f\d]{24}$/i },
  resourceUrl: { ...text(2048, false), validate: isResourceUrl },
}, { timestamps: true });

supportSchema.index({ type: 1, _id: -1 });
export default mongoose.model("Support", supportSchema);
