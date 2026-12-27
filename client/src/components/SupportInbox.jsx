import { useEffect, useState } from "react";
import { getSupport } from "../api";

const labels = {
  contact: "Contact messages",
  request: "Material requests",
  report: "Issue reports",
};

export default function SupportInbox() {
  const [type, setType] = useState("");
  const [cursors, setCursors] = useState([]);
  const [page, setPage] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setPage(null);
    setError("");
    getSupport(type, cursors.at(-1))
      .then(data => { if (active) setPage(data); })
      .catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [type, cursors]);

  return (
    <section className="glass admin-panel">
      <h2>Support inbox</h2>
      <div className="admin-actions">
        <select aria-label="Filter submissions" value={type} onChange={event => {
          setType(event.target.value);
          setCursors([]);
        }}>
          <option value="">All submissions</option>
          {Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <button className="admin-action" onClick={() => setCursors([])}>Refresh</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {!error && !page && <p role="status">Loading submissions…</p>}
      {page?.items.length === 0 && <p className="muted">No submissions yet.</p>}
      {page?.items.map(item => (
        <article className="support-item" key={item._id}>
          <div className="admin-bar">
            <strong>{labels[item.type]}</strong>
            <time className="muted" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString()}</time>
          </div>
          <h3>{item.subject || item.issueType}</h3>
          {item.type === "request" && <p>{item.resourceType} · {item.university} · {item.branch} · Semester {item.semester}</p>}
          <p className="muted">{[item.name, item.email].filter(Boolean).join(" · ") || "Anonymous"}</p>
          <p className="support-message">{item.message}</p>
          {item.resourceId && <p className="muted">Resource ID · {item.resourceId}</p>}
          {item.resourceUrl && <p className="muted">Reported URL · {item.resourceUrl}</p>}
        </article>
      ))}
      <div className="admin-actions">
        {cursors.length > 0 && <button className="admin-action" onClick={() => setCursors(cursors.slice(0, -1))}>Newer</button>}
        {page?.next && <button className="admin-action" onClick={() => setCursors([...cursors, page.next])}>Older</button>}
      </div>
    </section>
  );
}
