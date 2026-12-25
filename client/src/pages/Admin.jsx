import { useEffect, useState } from "react";
import { addResource, checkSession, deleteResource, getSubject, getSubjects, login } from "../api";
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
  if (status === "ready") return <ResourcePanel logout={logout} />;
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

const emptyForm = { subject: "", unit: "", title: "", type: "notes", url: "" };

function ResourcePanel({ logout }) {
  const [year, setYear] = useState("3");
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [resources, setResources] = useState([]);
  const [msg, setMsg] = useState("");
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const slug = subjects.find(s => s._id === form.subject)?.slug;
  const supportsUnit = form.type === "notes" || form.type === "book";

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
    getSubject(slug).then(data => {
      if (active) setResources(data.resources);
    }).catch(err => { if (active) setMsg(err.message); });
    return () => { active = false; };
  }, [slug, revision]);

  function changeSubject(subject) {
    setForm({ ...emptyForm, subject });
    setResources([]);
    setMsg("");
  }

  function changeYear(value) {
    changeSubject("");
    setSubjects([]);
    setYear(value);
  }

  async function write(action, message) {
    if (!slug || busy) return;
    setBusy(true);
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
    write(async () => {
      await addResource({ ...form, unit: supportsUnit && form.unit ? Number(form.unit) : null });
      setForm({ ...form, title: "", url: "" });
    }, "Added ✓");
  }

  function remove(id) {
    write(() => deleteResource(id), "Deleted");
  }

  return (
    <div className="glass panel">
      <h2>Add Resource</h2>
      <form onSubmit={submit}>
        <select disabled={busy} value={year} onChange={(e) => changeYear(e.target.value)}>{[1,2,3,4].map((y) => <option key={y} value={y}>Year {y}</option>)}</select>
        <select disabled={busy} required value={form.subject} onChange={(e) => changeSubject(e.target.value)}>
          <option value="">Select subject</option>{subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
        <select disabled={busy}
          value={form.type}
          onChange={(e) => {
            const type = e.target.value;
            setForm({ ...form, type, unit: type === "notes" || type === "book" ? form.unit : "" });
          }}
        >
          {["notes","book","pyq","syllabus","link"].map((t) => <option key={t}>{t}</option>)}
        </select>
        {supportsUnit && (
          <select disabled={busy} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value ? Number(e.target.value) : "" })}>
            <option value="">All Units / Complete {form.type === "book" ? "Book" : "Notes"}</option>
            {UNITS.map((unit) => <option key={unit} value={unit}>Unit {unit}</option>)}
          </select>
        )}
        <input disabled={busy} required maxLength={300} placeholder="File title (e.g. All Units Notes.pdf)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input disabled={busy} required type="url" maxLength={4096} placeholder="Drive / PDF link" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
        <button disabled={busy || !slug} className="btn">Add</button> <span className="muted">{msg}</span>
      </form>
      {resources.map((r) => {
        const unit = getResourceUnit(r);
        const unitLabel = unit
          ? ` · Unit ${unit}`
          : r.type === "notes" || r.type === "book"
            ? " · All Units"
            : "";
        return (
          <div key={r._id} className="row"><span>{r.title} <em>({r.type}{unitLabel})</em></span>
            <button disabled={busy} className="danger" onClick={() => remove(r._id)}>Delete</button></div>
        );
      })}
      <button className="link-btn" onClick={logout}>Logout</button>
    </div>
  );
}
