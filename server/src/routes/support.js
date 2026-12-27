import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import requireAdmin from "../middleware/auth.js";
import { handle } from "../middleware/errors.js";
import Support, { supportFields } from "../models/Support.js";

const pageSize = 20;
const validType = type => typeof type === "string" && Object.hasOwn(supportFields, type);

function validBody(body) {
  if (!validType(body?.type)) return false;
  return Object.entries(body).every(([key, value]) =>
    key === "type" || (supportFields[body.type].includes(key) &&
      (key === "semester" ? Number.isInteger(value) : typeof value === "string" && value.trim() !== "")));
}

export default function supportRoutes() {
  const router = Router();
  const limitSubmissions = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message: "Too many submissions. Try again in 15 minutes." },
  });

  router.post("/", limitSubmissions, handle(async (req, res) => {
    if (!req.is("application/json")) return res.status(415).json({ message: "Send JSON only" });
    if (!validBody(req.body)) return res.status(400).json({ message: "Invalid support fields" });
    await Support.create(req.body);
    res.status(201).json({ ok: true });
  }));

  router.get("/", requireAdmin, handle(async (req, res) => {
    const { type, before } = req.query;
    if ((type !== undefined && !validType(type)) ||
        (before !== undefined && (typeof before !== "string" || !/^[a-f\d]{24}$/i.test(before)))) {
      return res.status(400).json({ message: "Invalid inbox filter" });
    }
    const filter = {};
    if (type) filter.type = type;
    if (before) filter._id = { $lt: before };
    const items = await Support.find(filter).sort({ _id: -1 }).limit(pageSize + 1).lean();
    const more = items.length > pageSize;
    if (more) items.pop();
    res.json({ items, next: more ? items.at(-1)._id : null });
  }));

  return router;
}
