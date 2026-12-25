import React, { useRef, useState } from "react";
import { useLocation } from "react-router-dom";

const paths = {
  "/contact": "contact",
  "/request-notes": "request",
  "/report-issue": "report",
};
const modes = {
  contact: ["Contact us", "Send message", "Tell us how we can help."],
  request: ["Request notes or PYQs", "Send request", "Mention the unit, exam year or paper code you need."],
  report: ["Report an issue", "Send report", "Tell us what happened and which resource you were using."],
};

function httpUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
      ? url.href : "";
  } catch {
    return "";
  }
}

// Works on the three footer routes, or pass type="report", "request" or "contact" inside a Router.
export default function SupportForm({ type, endpoint, allowScreenshots = false }) {
  const { pathname, search } = useLocation();
  const mode = type ?? paths[pathname.replace(/\/+$/, "")] ?? "contact";
  if (!Object.hasOwn(modes, mode)) throw new Error("Unsupported support form type");
  const base = (import.meta.env?.VITE_BASE_URL || "").replace(/\/+$/, "");
  const api = endpoint || base + (base.endsWith("/api") ? "/support" : "/api/support");
  return <FormBody key={mode + search} mode={mode} api={api}
    query={new URLSearchParams(search)} allowScreenshots={allowScreenshots} />;
}

function FormBody({ mode, api, query, allowScreenshots }) {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const lock = useRef(false);
  const report = mode === "report";
  const pending = status === "sending";
  const [title, action, hint] = modes[mode];
  const resourceId = report ? query.get("resourceId")?.trim() : "";
  const resourceUrl = report ? httpUrl(query.get("resourceUrl")) : "";

  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = { type: mode };
    setError("");
    for (const [key, value] of data.entries()) {
      if (typeof value !== "string") continue;
      const clean = value.trim();
      if (!clean && form.elements.namedItem(key)?.required) {
        form.elements.namedItem(key).focus();
        setError("Please complete the required fields using more than spaces.");
        return;
      }
      if (clean) payload[key] = clean;
    }
    if (payload.semester) payload.semester = Number(payload.semester);
    if (resourceId) payload.resourceId = resourceId;
    if (payload.resourceUrl && !httpUrl(payload.resourceUrl)) {
      setError("Enter a complete http:// or https:// link without login details.");
      return;
    }
    const file = data.get("screenshot");
    let options = { headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) };
    if (file?.name) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
          file.size > 2 * 1024 * 1024 || !file.size) {
        setError("Choose a PNG, JPEG or WebP screenshot up to 2 MB.");
        return;
      }
      const body = new FormData();
      for (const [key, value] of Object.entries(payload)) body.append(key, value);
      body.append("screenshot", file);
      options = { body };
    }

    lock.current = true;
    setStatus("sending");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(api, { method: "POST", ...options, signal: controller.signal });
      if (response.status === 429) throw new Error("Too many submissions. Please wait before trying again.");
      if (!response.ok) throw new Error("The server could not accept this form. Please try again later.");
      if (response.status !== 204) {
        const result = await response.json().catch(() => null);
        if (!result || typeof result !== "object" || Array.isArray(result) ||
            result.success === false || result.ok === false || result.error) {
          throw new Error("We couldn't confirm your submission. Your draft is still here.");
        }
      }
      setStatus("sent");
    } catch (err) {
      setStatus("idle");
      setError(err.name === "AbortError" ? "The request timed out. Delivery is unconfirmed."
        : err instanceof TypeError ? "Could not reach support. Check your connection and try again."
        : err.message);
    } finally {
      clearTimeout(timer);
      lock.current = false;
    }
  }

  return (
    <section className="bb-support">
      <header>
        <span>Student support</span>
        <h1>{title}</h1>
      </header>
      {status === "sent" ? (
        <div role="status">
          <p>Thank you. We received your {report ? "report" : mode === "request" ? "request" : "message"}.</p>
          <button className="btn" type="button" onClick={() => setStatus("idle")}>Send another</button>
        </div>
      ) : (
        <form onSubmit={submit} aria-busy={pending}>
          <fieldset disabled={pending}>
            {!report && <label>Your name<input name="name" autoComplete="name" maxLength={100} required /></label>}
            <label className={report ? "wide" : ""}>Email{report && " (optional)"}
              <input type="email" name="email" autoComplete="email" maxLength={254} required={!report} />
            </label>
            {mode === "request" && <>
              <label>University<input name="university" placeholder="e.g. RTU" maxLength={120} required /></label>
              <label>Branch<input name="branch" placeholder="e.g. CSE" maxLength={80} required /></label>
              <label>Semester<select name="semester" defaultValue="" required>
                <option value="" disabled>Select semester</option>
                {Array.from({ length: 8 }, (_, i) => <option key={i} value={i+1}>Semester {i+1}</option>)}
              </select></label>
              <label>Material<select name="resourceType" defaultValue="" required>
                <option value="" disabled>Select material</option>
                <option>Notes</option><option value="PYQ">Previous year paper</option><option>Syllabus</option>
              </select></label>
            </>}
            {!report && <label className="wide">Subject
              <input name="subject" required maxLength={160} placeholder={mode === "request" ? "e.g. Operating Systems" : "How can we help?"} />
            </label>}
            {report && <>
              <label className="wide">Issue type<select name="issueType" required defaultValue="">
                <option value="" disabled>Choose an issue</option>
                {["Broken link", "PDF won't open", "Incorrect notes", "Wrong semester or subject",
                  "Website bug", "Copyright complaint", "Other"].map(x => <option key={x}>{x}</option>)}
              </select></label>
              {resourceId && <small className="wide">Resource ID: {resourceId}</small>}
              <label className="wide">Page or resource link (optional)
                <input type="url" name="resourceUrl" defaultValue={resourceUrl} maxLength={2048} placeholder="https://..." />
              </label>
              {allowScreenshots && <label className="wide">Screenshot (optional, up to 2 MB)
                <input type="file" name="screenshot" accept="image/png,image/jpeg,image/webp" />
              </label>}
            </>}
            <label className="wide">{report ? "What went wrong?" : "Message"}
              <textarea name="message" placeholder={hint} rows={5} maxLength={3000} required />
            </label>
            {error && <div role="alert" className="wide">{error}</div>}
            <button className="btn wide" type="submit">{pending ? "Sending…" : action}</button>
          </fieldset>
        </form>
      )}
    </section>
  );
}
