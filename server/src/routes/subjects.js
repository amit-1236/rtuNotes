import { Router } from "express";
import Subject from "../models/Subject.js";
import { handle } from "../middleware/errors.js";
import Resource, { isResourceUrl } from "../models/Resource.js";
const router = Router();
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/subjects?year=3&q=cloud
router.get("/", handle(async (req, res) => {
  const { year, q } = req.query;
  if ((year !== undefined && (typeof year !== "string" || !/^[1-4]$/.test(year))) ||
      (q !== undefined && (typeof q !== "string" || q.length > 150))) {
    return res.status(400).json({ message: "Invalid year or search term" });
  }
  const filter = {};
  if (year) filter.year = Number(year);
  if (q) filter.name = new RegExp(escapeRe(q), "i");
  res.json(await Subject.find(filter).sort({ year: 1, order: 1 }));
}));

// GET /api/subjects/:slug -> subject + its resources
router.get("/:slug", handle(async (req, res) => {
  const subject = await Subject.findOne({ slug: req.params.slug });
  if (!subject) return res.status(404).json({ message: "Subject not found" });
  const resources = await Resource.find({ subject: subject._id }).sort({ createdAt: -1 });
  res.json({ subject, resources: resources.filter(item => isResourceUrl(item.url)) });
}));
export default router;
