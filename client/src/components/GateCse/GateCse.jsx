import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gateData from "./gateData.json";

const { resources, books } = gateData;

export const resourceRoutes = [
  {
    path: "/gate/resources",
    heading: "subject-wise lectures",
    label: "Subjects",
    description: "Find GATE CSE lectures, revision videos and practice tests by subject, from operating systems to algorithms. Some sites require sign-in.",
    groups: resources.filter(group => group.desc),
  },
  {
    path: "/gate/resources/practice",
    heading: "PYQs and mock tests",
    label: "Practice & PDFs",
    ariaLabel: "Practice and PDFs",
    description: "Practise GATE CSE previous year questions (PYQs) and mock tests. Use the question banks and PDFs to review topics you missed.",
    groups: resources.filter(group => !group.desc),
  },
  {
    path: "/gate/resources/books",
    heading: "reference books",
    label: "Books",
    ariaLabel: "Reference books",
    description: "Choose GATE CSE reference books by subject, author and suggested chapters. Check your edition before reading. Only the open textbook has a free link.",
  },
];

function renderLink({ label, url }) {
  return (
    <a key={url} className="gc-link" href={url} target="_blank" rel="noopener noreferrer">
      {label}<span aria-hidden="true">↗</span>
    </a>
  );
}

function renderGroup({ code, name, desc, links }) {
  return (
    <details key={code} className="gate-subject gc-row">
      <summary>
        <span className="gate-subject-code">{code}</span>
        <span className="gate-subject-name">{name}{desc && <small>{desc}</small>}</span>
        <span className="gc-count">{links.length} {links.length === 1 ? "resource" : "resources"}</span>
        <span className="gate-chevron" aria-hidden="true">⌄</span>
      </summary>
      <div className="gc-links">{links.map(renderLink)}</div>
    </details>
  );
}

function renderBook({ code, title, author, edition, chapters, url }) {
  return (
    <article className="gc-book" key={title}>
      <span className="gate-subject-code">{code}</span>
      <div>
        <h2>{title}</h2>
        <p>{author}{edition && ` · ${edition} ed.`}</p>
        {chapters && (
          <details>
            <summary>Suggested chapters</summary>
            <p>{chapters}</p>
          </details>
        )}
        {url && renderLink({ label: "Read free online", url })}
      </div>
    </article>
  );
}

export default function GateCse({ route }) {
  const heading = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current.focus({ preventScroll: true });
  }, [route.path]);

  return (
    <div className="gc-wrap">
      <Link to="/gate" className="gate-back">← Back to GATE</Link>
      <h1 ref={heading} tabIndex={-1}>GATE CSE <span className="grad">{route.heading}</span></h1>

      <nav className="gc-nav" aria-label="GATE CSE resources">
        {resourceRoutes.map(({ path, label }) => (
          <Link key={path} to={path} aria-current={path === route.path ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>

      <section className="gc-section" aria-label={route.ariaLabel || route.label}>
        <p>{route.description}</p>
        {route.groups ? (
          <div className="gate-subject-list">{route.groups.map(renderGroup)}</div>
        ) : (
          <div className="gc-books">{books.map(renderBook)}</div>
        )}
      </section>
      <small className="gc-credits">
        Resources compiled by Anjali Chauhan (GATE AIR 13). Chapter guide by Nikhil Dhama (AIR 8, 2021).
      </small>
    </div>
  );
}
