import { Router } from "express";
import Resource from "../models/Resource.js";
import Subject from "../models/Subject.js";
import requireAdmin from "../middleware/auth.js";
import { handle } from "../middleware/errors.js";

const router = Router();
const isId = value => typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
const fields = ["subject", "title", "type", "unit", "url"];

function validBody(body) {
  if (!body || Array.isArray(body) || typeof body !== "object") return false;
  const keys = Object.keys(body);
  return keys.length > 0 && keys.every(key => {
    if (!fields.includes(key)) return false;
    if (key === "subject") return isId(body.subject);
    if (key === "unit") return body.unit === null || Number.isInteger(body.unit);
    return typeof body[key] === "string";
  });
}

router.use(requireAdmin);
router.param("id", (req, res, next, id) => {
  if (!isId(id)) return res.status(400).json({ message: "Invalid resource ID" });
  next();
});

const write = handle(async (req, res) => {
  const { id } = req.params;
  const { version, ...fields } = req.body || {};
  if (!validBody(fields) || (version !== undefined &&
      (!id || !Number.isSafeInteger(version) || version < 0))) {
    return res.status(400).json({ message: "Invalid resource fields" });
  }
  const resource = id ? await Resource.findById(id) : new Resource();
  if (!resource) return res.status(404).json({ message: "Resource not found" });
  // Cover edits since the form opened. Mongoose also checks for races during save.
  if (version !== undefined && version !== (resource.__v ?? 0)) {
    return res.status(409).json({ message: "Resource changed. Cancel and reopen the latest version." });
  }

  // Validate the merged document, including an existing unit on a type-only edit.
  resource.set(fields);
  await resource.validate();
  if (!await Subject.exists({ _id: resource.subject })) {
    return res.status(400).json({ message: "Unknown subject" });
  }
  await resource.save();
  res.status(id ? 200 : 201).json(resource);
});

router.post("/", write);
router.put("/:id", write);
router.delete("/:id", handle(async (req, res) => {
  const deleted = await Resource.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: "Resource not found" });
  res.json({ ok: true });
}));

export default router;
