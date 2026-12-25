import { createHash, timingSafeEqual } from "node:crypto";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import jwt from "jsonwebtoken";
import requireAdmin from "../middleware/auth.js";

const digest = value => createHash("sha256").update(value).digest();

export default function authRoutes() {
  const router = Router();
  const limitLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message: "Too many login attempts. Try again in 15 minutes." },
  });

  router.post("/login", limitLogin, (req, res) => {
    const { email, password } = req.body || {};
    const validPassword = typeof password === "string" &&
      timingSafeEqual(digest(password), digest(process.env.ADMIN_PASSWORD));
    if (!validPassword || email !== process.env.ADMIN_EMAIL) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token });
  });
  router.get("/session", requireAdmin, (req, res) => res.json({ ok: true }));
  return router;
}
