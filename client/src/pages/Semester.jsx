import { Link, useParams } from "react-router-dom";
import { ordinals, semesterGuides, yearOf } from "../data/semesters";

export default function Semester() {
  const { number } = useParams();
  const guide = semesterGuides.find(item => String(item.number) === number);
  if (!guide) return <Link className="back" to="/years">Semester not found. Browse RTU years →</Link>;

  const year = yearOf(number);
  return (
    <article className="semester-page">
      <Link to={`/year/${year}`} className="back">← RTU {ordinals[year]} year subjects</Link>
      <p className="subject-eyebrow">B.Tech · {year === 1 ? "First-year groups" : "Computer Science & Engineering"}</p>
      <h1>RTU <span className="grad">{ordinals[number]} semester</span> notes and revision</h1>
      <p>{guide.description}</p>
      <section className="study-panel glass">
        <div>
          <h2>Selected subjects</h2>
          {guide.subjects.map(([name, slug]) => (
            <Link className="link" to={`/subject/${slug}`} key={slug}>{name} →</Link>
          ))}
          <p className="muted">Materials are being added. <Link to="/request-notes" className="link">Request notes</Link> for a missing unit.</p>
        </div>
        <div>
          <p className="subject-eyebrow">Worked example</p>
          <h2>{guide.example}</h2>
          <p>{guide.note}</p>
        </div>
      </section>
      <p className="muted">
        These are study suggestions. Subjects can vary by branch, batch, group and elective.{" "}
        <a className="link" href="https://rtu.ac.in/index/syllabusfilter.php" target="_blank" rel="noreferrer">Check your RTU syllabus ↗</a>
      </p>
      <nav aria-label="RTU semesters" className="semester-links">
        {semesterGuides.map(item => (
          <Link key={item.number} to={`/semester/${item.number}`} aria-current={guide === item ? "page" : undefined}>
            Sem {item.number}
          </Link>
        ))}
      </nav>
    </article>
  );
}
