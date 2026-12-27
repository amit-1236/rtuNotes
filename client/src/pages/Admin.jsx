import { useEffect, useRef, useState } from "react";
import { addResource, checkSession, deleteResource, getSubject, getSubjects, login, updateResource } from "../api";
import SupportInbox from "../components/SupportInbox";
import { getResourceUnit, UNITS } from "../resources";

export default function Admin() {
  const [status, setStatus] = useState(() => localStorage.getItem("token") ? "checking" : "login");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    function expired() {
      setStatus("login");
      setMsg("Your session ended. Please sign in again.");
    }
    function sync(event) {
      if (event.key === "token" || event.key === null) {
        setStatus(localStorage.getItem("token") ? "checking" : "login");
      }
    }
    window.addEventListener("admin-session-ended", expired);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("admin-session-ended", expired);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (status !== "checking") return;
    let active = true;
    checkSession().then(() => {
      if (active) setStatus("ready");
    }).catch(err => {
      if (active && localStorage.getItem("token")) {
        setStatus("login");
        setMsg(err.message);
      }
    });
    return () => { active = false; };
  }, [status]);

  async function doLogin(e) {
    e.preventDefault();
    const credentials = Object.fromEntries(new FormData(e.currentTarget));
    setStatus("pending");
    try {
      const { token } = await login(credentials);
      localStorage.setItem("token", token);
      setMsg("");
      setStatus("ready");
    } catch (err) {
      setStatus("login");
      setMsg(err.message);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setStatus("login");
    setMsg("");
  }

  if (status === "checking") return <p role="status">Checking session…</p>;
  if (status === "ready") return <Dashboard logout={logout} />;
  return (
    <form className="glass panel" onSubmit={doLogin}>
      <h2>Admin Login</h2>
      <input required name="email" autoComplete="username" aria-label="Email" placeholder="Email" />
      <input required name="password" type="password" autoComplete="current-password" aria-label="Password" placeholder="Password" />
      <button className="btn" disabled={status === "pending"}>Login</button>
      <p className="muted" role="status">{msg}</p>
    </form>
  );
}

function Dashboard({ logout }) {
  const [inbox, setInbox] = useState(false);
  return (
    <section className="admin-dashboard">
      <header className="admin-bar">
        <h1>Admin dashboard</h1>
        <button className="admin-action" onClick={logout}>Logout</button>
      </header>
      <div className="admin-switch">
        <button aria-pressed={!inbox} onClick={() => setInbox(false)}>Resources</button>
        <button aria-pressed={inbox} onClick={() => setInbox(true)}>Support inbox</button>
      </div>
      <div hidden={inbox}><ResourcePanel /></div>
      {inbox && <SupportInbox />}
    </section>
  );
}

const emptyForm = { subject: "", unit: "", title: "", type: "notes", url: "" };

function ResourcePanel() {
  const [year, setYear] = useState("3");
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [resources, setResources] = useState([]);
  const [msg, setMsg] = useState("");
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);
  const titleInput = useRef(null);
  const slug = subjects.find(s => s._id === form.subject)?.slug;
  const supportsUnit = form.type === "notes" || form.type === "book";
  const inferred = getResourceUnit({ title: form.title });

  useEffect(() => {
    let active = true;
    getSubjects(year).then(items => {
      if (active) setSubjects(items);
    }).catch(err => { if (active) setMsg(err.message); });
    return () => { active = false; };
  }, [year]);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    getSubject(slug).then(data => {
      if (active) setResources(data.resources);
    }).catch(err => {
      if (active) {
        setResources(null);
        setMsg(err.message);
      }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug, revision]);

  function changeSubject(subject) {
    setEditing(null);
    setForm({ ...emptyForm, subject });
    setResources([]);
    setMsg("");
  }

  function edit(resource) {
    const { title, type, url, unit } = resource;
    setEditing(resource);
    setForm({ subject: form.subject, title, type, url, unit: unit === undefined ? "auto" : unit ?? "" });
    setMsg("");
    titleInput.current.focus();
    titleInput.current.scrollIntoView({ block: "center" });
  }

  function cancel() {
    changeSubject(form.subject);
    setRevision(n => n + 1);
  }

  function changeYear(value) {
    changeSubject("");
    setSubjects([]);
    setYear(value);
  }

  async function write(action, message) {
    if (!slug || busy) return;
    setBusy(true);
    setMsg("");
    try {
      await action();
      setMsg(message);
      setResources([]);
      setRevision(n => n + 1);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  function submit(e) {
    e.preventDefault();
    const unit = !supportsUnit || !form.unit ? null : form.unit === "auto" ? undefined : Number(form.unit);
    const body = { ...form, unit, title: form.title.trim(), url: form.url.trim() };
    if (!body.title) return setMsg("Enter a file title.");
    write(async () => {
      if (editing) {
        await updateResource(editing._id, { ...body, version: editing.__v ?? 0 });
        setEditing(null);
        setForm({ ...emptyForm, subject: form.subject });
      } else {
        await addResource(body);
        setForm({ ...form, title: "", url: "" });
      }
    }, editing ? "Changes saved." : "Resource added.");
  }

  function remove(id) {
    write(() => deleteResource(id), "Deleted");
  }

  return (
    <div className="glass admin-panel">
      <h2>{editing ? "Edit resource" : "Add resource"}</h2>
      <form className="resource-editor" onSubmit={submit}>
        <label>Academic year
          <select disabled={busy} value={year} onChange={e => changeYear(e.target.value)}>
            {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
          </select>
        </label>
        <label>Subject
          <select disabled={busy} required value={form.subject} onChange={e => changeSubject(e.target.value)}>
            <option value="">Select subject</option>
            {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </label>
        <label>Material type
          <select disabled={busy} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
            {["notes", "book", "pyq", "syllabus", "link"].map(t => <option key={t}>{t}</option>)}
          </select>
        </label>
        {supportsUnit && <label>Unit
          <select disabled={busy} value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
            {editing && editing.unit === undefined &&
              <option value="auto">From title ({inferred ? `Unit ${inferred}` : "All Units"})</option>}
            <option value="">All Units</option>
            {UNITS.map(unit => <option key={unit} value={unit}>Unit {unit}</option>)}
          </select>
        </label>}
        <label className="wide">File title
          <input ref={titleInput} disabled={busy} required maxLength={300} placeholder="e.g. All Units Notes.pdf"
            value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
        </label>
        <label className="wide">Resource URL
          <input disabled={busy} required type="url" maxLength={4096} placeholder="https://..."
            value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} />
        </label>
        <div className="wide admin-actions">
          <button disabled={busy || !slug} className="btn">{busy ? "Working…" : editing ? "Save changes" : "Add resource"}</button>
          {editing && <button type="button" className="admin-action" disabled={busy} onClick={cancel}>Cancel</button>}
          <span className="muted" role="status">{msg}</span>
        </div>
      </form>
      {slug && <h3>Subject resources</h3>}
      {slug && loading && <p role="status">Loading resources…</p>}
      {slug && !loading && !resources && <button className="admin-action" onClick={() => {
        setMsg("");
        setRevision(n => n + 1);
      }}>Retry</button>}
      {slug && !loading && resources?.length === 0 && <p className="muted">No resources yet.</p>}
      {resources?.map((r) => {
        const unit = getResourceUnit(r);
        const unitLabel = unit
          ? ` · Unit ${unit}`
          : r.type === "notes" || r.type === "book"
            ? " · All Units"
            : "";
        return (
          <div key={r._id} className="row">
            <div>{r.title}<p className="muted">{r.type}{unitLabel}</p></div>
            <div className="admin-actions">
              <button disabled={busy || !!editing} className="admin-action" onClick={() => edit(r)}>Edit</button>
              <button disabled={busy || !!editing} className="danger" onClick={() => remove(r._id)}>Delete</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
