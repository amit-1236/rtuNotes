// Express 4 needs rejected route promises forwarded explicitly.
export const handle = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

export function errors(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.status === 413) return res.status(413).json({ message: "Request too large" });
  if (err.status === 415) return res.status(415).json({ message: "Unsupported encoding" });
  if (err.status === 400 || ["ValidationError", "CastError"].includes(err.name)) {
    return res.status(400).json({ message: "Invalid request" });
  }
  if (err.name === "VersionError" || err.code === 11000) {
    return res.status(409).json({ message: "Record changed. Refresh and try again." });
  }
  console.error("API failure", req.method, req.route?.path || "unknown route");
  res.status(500).json({ message: "Internal server error" });
}
