import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gateData from "./gateData.json";

const { resources, books } = gateData;

export const resourceRoutes = [
  {
    path: "/resources",
    label: "Subjects",
    description: "Choose a subject for lectures, revision and practice tests. Some sites require sign-in.",
    groups: resources.filter(group => group.desc),
  },
  {
    path: "/resources/practice",
    label: "Practice & PDFs",
    ariaLabel: "Practice and PDFs",
    description: "Take a mock test, solve past papers or browse question banks.",
    groups: resources.filter(group => !group.desc),
  },
  {
    path: "/resources/books",
    label: "Books",
    ariaLabel: "Reference books",
    description: "Check the suggested chapters against your edition. Only the open textbook has a free reading link.",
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

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    heading.current.focus({ preventScroll: true });
  }, []);

  return (
    <div className="gc-wrap">
      <Link to="/gate" className="gate-back">← Back to GATE</Link>
      <h1 ref={heading} tabIndex={-1}>GATE CSE <span className="grad">resources</span></h1>

      <nav className="gc-nav" aria-label="GATE CSE resources">
        {resourceRoutes.map(({ path, label }) => (
          <Link key={path} to={`#${path}`} aria-current={path === route.path ? "page" : undefined}>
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
