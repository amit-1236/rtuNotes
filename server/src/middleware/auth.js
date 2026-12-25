import jwt from "jsonwebtoken";

export default function requireAdmin(req, res, next) {
  const token = /^Bearer ([^\s]+)$/i.exec(req.get("Authorization") || "")?.[1];
  let claims;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (!Number.isFinite(claims.exp)) return res.status(401).json({ message: "Unauthorized" });
  if (claims.role !== "admin") return res.status(403).json({ message: "Admin access required" });
  next();
}
