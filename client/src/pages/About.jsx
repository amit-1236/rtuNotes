import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigationType } from "react-router-dom";
import { SITE_NAME, SITE_SUFFIX } from "../config";

const studyLinks = [
  {
    to: "/years",
    title: "Semester resources",
    description: "Notes, books and previous year papers",
    icon: <path d="M12 6C9 4 6 4 2 4.5v14C6 18 9 18 12 20c3-2 6-2 10-1.5v-14C18 4 15 4 12 6Zm0 0v14" />,
  },
  {
    to: "/gate",
    title: "GATE CS preparation",
    description: "Syllabus, lectures and practice tests",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),
  },
  {
    to: "/skills",
    title: "Tech skills",
    description: "Explore fields from web development to AI",
    icon: <path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16" />,
  },
];

function Arrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 12h16m-7-7 7 7-7 7" />
    </svg>
  );
}

export default function About() {
  const heading = useRef(null);
  const { key } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `About Us | ${SITE_NAME} ${SITE_SUFFIX}`;
    if (navigationType !== "POP") heading.current.focus({ preventScroll: true });
    return () => { document.title = previousTitle; };
  }, [key, navigationType]);

  return (
    <article className="about-page">
      <header className="about-hero">
        <div>
          <p className="about-label">About us</p>
          <h1 ref={heading} tabIndex={-1}>Meet your <br /><span className="grad">{SITE_NAME}.</span></h1>
          <p className="about-intro">
            {SITE_NAME} means “big brother” in Hindi. We help engineering students find
            the notes, books and past papers they’d usually ask a senior for.
          </p>
          <Link to="/years" className="btn about-action">Browse by year <Arrow /></Link>
        </div>
        <img src="/about-study.webp" width="1536" height="1024"
          alt="Two students working through an engineering diagram together" />
      </header>

      <section className="about-story" aria-labelledby="about-story-title">
        <div>
          <h2 id="about-story-title">Why we built this</h2>
          <p>
            The exam is tomorrow. You know someone shared the Unit 3 notes in the
            class group, but that was three months and a thousand messages ago.
          </p>
          <p>
            We bring those scattered links together by year and subject. You can
            jump to a single unit, revise from a complete set of notes or see
            how a topic came up in a previous exam.
          </p>
        </div>
        <nav className="about-links" aria-label="Study resources">
          {studyLinks.map(({ to, title, description, icon }) => (
            <Link key={to} to={to}>
              <svg className="about-icon" width="24" height="24" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"
                strokeLinecap="round" aria-hidden="true">
                {icon}
              </svg>
              <span><strong>{title}</strong>{description}</span>
              <Arrow />
            </Link>
          ))}
        </nav>
      </section>
    </article>
  );
}
