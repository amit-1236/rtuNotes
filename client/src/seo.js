import { SITE_NAME, SITE_URL, YEARS } from "./config";
import { guidesForYear, ordinals, semesterGuides, yearDescriptions, yearOf } from "./data/semesters";
import { skillPaths } from "./data/skillsData";
import { resourceRoutes } from "./components/GateCse/GateCse";

export const publicPages = [
  {
    path: "/", label: "Home", title: "RTU Notes, GATE CSE Resources & Free Courses",
    description: "Browse RTU B.Tech notes and PYQs by year and semester, prepare for GATE CSE and find free courses in AI, machine learning and web development.",
  },
  {
    path: "/years", label: "RTU notes", title: "RTU B.Tech Notes by Year & Semester",
    description: "Choose your Rajasthan Technical University B.Tech year to explore semesters 1–8, revision examples, subject notes, books and previous year papers.",
  },
  ...YEARS.map(year => {
    const [first, second] = guidesForYear(year);
    return {
      path: `/year/${year}`, parent: "/years", label: `${ordinals[year]} year`,
      title: `RTU B.Tech ${ordinals[year]} Year Notes for Semesters ${first.number} & ${second.number}`,
      description: yearDescriptions[year],
    };
  }),
  ...semesterGuides.map(guide => ({
    path: `/semester/${guide.number}`, parent: `/year/${yearOf(guide.number)}`, label: `Semester ${guide.number}`,
    title: `RTU ${ordinals[guide.number]} Semester Notes and Revision`,
    description: guide.description,
  })),
  {
    path: "/skills", label: "Free courses", title: "Free Tech Courses in AI/ML, Web Development & DSA",
    description: "Compare free online courses in web development, AI and machine learning, algorithms, data science and cybersecurity. Try a project for each skill.",
  },
  ...skillPaths.map(skill => ({
    path: `/skills/${skill.id}`, parent: "/skills", label: skill.title,
    title: `Free ${skill.title} Course & Project`, description: skill.course.description,
  })),
  {
    path: "/gate", label: "GATE CSE", title: "GATE CSE 2027 Syllabus & Preparation Resources",
    description: "Plan your GATE Computer Science revision with a subject-wise syllabus, General Aptitude topics, NPTEL lectures, practice papers and reference books.",
  },
  ...resourceRoutes.map(route => ({
    path: route.path, parent: route.path === "/gate/resources" ? "/gate" : "/gate/resources",
    label: route.label, title: `GATE CSE ${route.heading}`, description: route.description,
  })),
  {
    path: "/about", label: "About", title: "About Us",
    description: "Learn how Bade Bhaiya helps engineering students find RTU study materials, prepare for GATE and learn new tech skills.",
  },
];

export const utilityPages = [
  { path: "/admin", title: "Admin" },
  { path: "/contact", title: "Contact" },
  { path: "/request-notes", title: "Request Notes or PYQs" },
  { path: "/report-issue", title: "Report an Issue" },
].map(page => ({ ...page, noindex: true }));

export function pageFor(path) {
  return [...publicPages, ...utilityPages].find(page => page.path === path)
    || { title: "Page not found", noindex: true };
}

export function subjectPage({ subject, resources }) {
  const types = { notes: "notes", book: "books", pyq: "PYQs", syllabus: "syllabi", link: "links" };
  const available = Object.keys(types).filter(type => resources.some(item => item.type === type));
  const materials = new Intl.ListFormat("en").format(available.map(type => types[type])) || "study materials";
  return {
    path: `/subject/${subject.slug}`, parent: `/year/${subject.year}`, label: subject.name,
    title: `RTU ${subject.name} ${materials}`,
    description: `Browse ${materials} for ${subject.name} in RTU B.Tech ${ordinals[subject.year]} year. Search by title or filter by resource type.`,
    noindex: !resources.length,
  };
}

export function structuredData(page) {
  const context = "https://schema.org";
  if (page.path === "/") {
    return { "@context": context, "@type": "WebSite", name: SITE_NAME, url: SITE_URL + "/" };
  }
  const trail = [page];
  while (trail[0].path !== "/") trail.unshift(pageFor(trail[0].parent || "/"));
  return {
    "@context": context,
    "@type": "BreadcrumbList",
    itemListElement: trail.map(({ path, label }, index) => ({
      "@type": "ListItem", position: index + 1, name: label, item: SITE_URL + path,
    })),
  };
}
