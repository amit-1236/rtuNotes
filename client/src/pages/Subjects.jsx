import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getSubjects } from "../api";
import { guidesForYear, ordinals, yearDescriptions } from "../data/semesters";

export default function Subjects({ catalog = [] }) {
  const { year } = useParams();
  const guides = guidesForYear(Number(year));
  const [q, setQ] = useState("");
  const [list, setList] = useState(() => catalog.filter(subject => String(subject.year) === year));
  const [status, setStatus] = useState(list.length ? "" : "Loading subjects…");
  useEffect(() => {
    if (!/^[1-4]$/.test(year)) return;
    let current = true;
    getSubjects(year, q).then(subjects => {
      if (!current) return;
      setList(subjects);
      setStatus(subjects.length ? "" : "No matching subjects found.");
    }).catch(() => {
      if (!current) return;
      if (q) setList([]);
      setStatus("Unable to refresh subjects. Please try again later.");
    });
    return () => { current = false; };
  }, [year, q]);
  if (!/^[1-4]$/.test(year)) return <Link className="back" to="/years">Year not found. Browse RTU years →</Link>;

  return (
    <>
      <Link to="/years" className="back">← Back to years</Link>
      <h1>RTU B.Tech <span className="grad">{ordinals[year]} year</span> notes and PYQs</h1>
      <p className="muted">{yearDescriptions[year]}</p>
      <nav className="semester-links" aria-label="Semester guides">
        {guides.map(guide => (
          <Link key={guide.number} to={`/semester/${guide.number}`}>
            <strong>Semester {guide.number}</strong>
            <span className="muted">{guide.focus}</span>
          </Link>
        ))}
      </nav>
      <div className="head-row">
        <h2>All {ordinals[year]} year subjects</h2>
        <input aria-label="Search subjects" className="search" placeholder="Search subjects..." value={q} maxLength={150} onChange={(e) => setQ(e.target.value)} />
      </div>
      {status && <p role="status">{status}</p>}
      <div className="grid three">
        {list.map((s) => (
          <Link key={s.slug} to={`/subject/${s.slug}`} className="card glass">
            <h3>{s.name}</h3>
            <p>Check available study materials</p>
            <span className="link">View Resources →</span>
          </Link>
        ))}
      </div>
    </>
  );
}
