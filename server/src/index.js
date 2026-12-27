import { pathToFileURL } from "node:url";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { validateConfig } from "./config/env.js";
import { errors } from "./middleware/errors.js";
import authRoutes from "./routes/auth.js";
import subjectRoutes from "./routes/subjects.js";
import resourceRoutes from "./routes/resources.js";
import supportRoutes from "./routes/support.js";

export function createApp() {
  const { origin, hops } = validateConfig(process.env);
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", hops);
  app.use((req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Cache-Control", "no-store");
    res.vary("Origin");
    if (req.headers.origin && req.headers.origin !== origin) {
      return res.status(403).json({ message: "Origin not allowed" });
    }
    next();
  });
  app.use(cors({ origin, allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "DELETE"] }));
  app.use(express.json({ limit: "32kb" }));
  app.get("/api/health", (_, res) => res.json({ ok: true }));
  app.get("/api/ready", (_, res) => {
    const ok = mongoose.connection.readyState === 1;
    res.status(ok ? 200 : 503).json({ ok });
  });
  app.use("/api/auth", authRoutes());
  app.use("/api/subjects", subjectRoutes);
  app.use("/api/resources", resourceRoutes);
  app.use("/api/support", supportRoutes());
  app.use((req, res) => res.status(404).json({ message: "Route not found" }));
  app.use(errors);
  return app;
}

// Importing the app factory in tests must not load credentials or connect to MongoDB.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  dotenv.config();
  const app = createApp();
  try {
    await connectDB();
  } catch {
    console.error("Database connection failed. Check database configuration and access.");
    process.exit(1);
  }
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API running at port ${port}`));
}
