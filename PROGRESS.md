# Project progress

## 2026-12-27 Release checks and deployment guide

Working tree on `main` after `ba430da`. [GitHub Actions](https://github.com/amit-1236/rtuNotes/actions/runs/52052933646) passed both installs, server suites, build and Chrome for that commit. The following changes are local and still need a hosted run.

- Upgraded Mongoose and its MongoDB driver, React Router DOM and Vite after npm reported dependency advisories. Both full and production-only audits subsequently reported zero known vulnerabilities.
- Added a [staging checklist](README.md#render-deployment) and a [read-only deployment check](client/checks/deployment.js). The browser suite exercises it with separate loopback origins and confirms rejection of a mismatched site origin. Five malformed or missing URL combinations were rejected at the command line.
- Clean installs from the updated lockfiles, JavaScript syntax checks, all seven security groups, disposable MongoDB tests, the Vite build and the Chrome suite passed. A separate production-only API install retained 57 distinct subjects after two seeds into a new temporary database. Chrome also checked home, years, year 3 search, direct subject reload, About, GATE and all five skill card destinations. External files were outside the checks.

Next, run CI on the updated commit and deploy to staging with a dedicated database. Verify the real HTTPS origins, database access, private workflows, proxy limits, backups and support retention. No hosted services or existing databases were changed.

## 2026-12-27 Support, resource editing and deployment preparation

Committed in `ba430da`. Students can send all three support forms to MongoDB. The admin dashboard includes a private, filterable inbox and resource editing with cancel, conflict recovery and legacy unit handling. Added API readiness, a [Render Blueprint](render.yaml), [CI checks](.github/workflows/checks.yml) and [local verification commands](README.md#verification).

| Check | Result and scope |
| --- | --- |
| Clean install and build | Installed both packages from lockfiles in a fresh copy without local settings. The Vite production build, JavaScript syntax checks and seven isolated HTTP test groups passed. |
| Disposable MongoDB | Tested public catalog reads, authorized and denied writes, concurrent and stale edits, missing and null units, rejected database writes, invalid legacy links, readiness after disconnect and private support pagination. A separate production-only install started successfully. Two seeds against a new temporary database retained 57 distinct slugs. |
| Headless Chrome | Used a production client build and a separate loopback API origin. Verified three submissions, draft recovery after a network failure, inbox filtering, session rejection, login, logout, year switching, add, edit, cancel, stale draft recovery, delete and the updated student resource without duplication. Checked dark desktop and light mobile dashboard layouts. |
| Deployment | Validated the Blueprint against Render's published JSON schema. Ran the workflow commands locally. Hosted checks passed after the push. No hosted deployment took place and no existing database was seeded or modified. |

## 2026-12-26 API and admin security

Committed in `8d694d9`. Added startup checks, login throttling, strict admin sessions, restricted origins, shared write validation and JSON error handling. The admin client verifies saved sessions, clears rejected sessions and ignores stale year and subject responses.

The client build and server syntax checks passed. Five HTTP test groups used synthetic credentials, real Mongoose validation and stubbed database calls. Chrome with simulated responses verified login, a delayed two-year switch, legacy unit display, a rejected delete and session cleanup. Read-only local API checks returned 200 for health and year 3 subjects and 401 for an anonymous session. No seed or live database writes were performed.

## 2026-12-26 Wider layout

Committed in `24cf83a`. Centered the navbar at 80% and main and footer content at 85%. Removed the nested subject and home skill grid width caps. The production build passed. Chrome confirmed the requested widths and no horizontal page overflow in both themes on the nine routes listed below at 320, 360, 390, 461, 561, 801, 961 and 1600 px.

## 2026-12-26 Theme switch

Committed in `24cf83a`. Added a persistent navbar theme switch, a cream light palette and a two-row navigation layout through 960 px. The client build passed. Chrome verified the dark default, switching both ways, persistence across page loads and unchanged footer background. Checked navigation and main widths at 320, 390, 801 and 1320 px on home, years, about, admin login, GATE, skills and all three support routes.

## 2026-12-26 README refresh

Committed in `b361449`. Updated the GitHub overview, setup, catalog guidance and build instructions. Checked relative links and command names against the repository.

## 2026-12-25 About Us

Added [About.jsx](client/src/pages/About.jsx) at `/about` in `6e1c005`, with an original illustration, responsive layout and links from the header and footer. The page explains the project's purpose and points students to the year selector, GATE CS and tech skills.

The client production build passed. Headless Chrome checked eight viewport widths from 320 to 1440 px, the page title, header and footer navigation, keyboard focus, scrolling and all three study destinations. These checks covered client navigation only. The remaining footer task is to give Support Us a destination or hide the link.

## 2026-12-25 support forms

Committed in `6e1c005`. Styled all three existing support routes with the shared dark theme and responsive fields. The client build passed. Headless Chrome confirmed field positions and no horizontal overflow at 360 and 1280 px on each route. Delivery was verified on December 27.

## Previous review

**Historical review from 2026-12-16** on `main` at `327cd56`, including local changes. Deployment and live data were outside that review.

## December 16 handoff

The codebase review and four root documents are complete. No application source changed during the review. Read [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) for the route and schema reference and [ROADMAP.md](ROADMAP.md) for recommended priorities.

The following work was already present **outside the last commit** when reviewed. Check the working tree before continuing.

| Area | Existing local changes |
| --- | --- |
| Resource management | `server/src/models/Resource.js` adds an optional unit. `client/src/resources.js` resolves single units and all-unit fallbacks. `client/src/pages/Admin.jsx` supports All Units (`null`) or Units 1–5 for notes and books, and omits units for other types. |
| Student resource view | `client/src/pages/Subject.jsx` adds category tabs, filtering, two-column unit containers, an “All Units” section for combined PDFs, document previews and a PYQ table. |
| GATE and styling | `client/src/pages/Home.jsx` adds the promotion. `client/src/pages/Gate.jsx` wraps the expandable syllabus inside a collapsed “See full syllabus” section. `client/src/index.css` styles these and the resource views. |

The existing [client guide](client/AGENTS.md) was also untracked. The review preserved it.

## Implemented in source

- **Student browsing** includes four year cards, API-backed subject search, slug-based detail pages, local resource search, category counts and empty states.
- **Resource management** includes admin login and logout and listing, adding, editing and deleting a subject's links.
- **Catalog and API** include subject upserts, Mongoose models, public catalog reads, health and readiness checks, public support submissions and JWT checks on inbox reads and resource writes.
- **Learning content** includes certification links, a skills preview and listing, and a static GATE CS outline.

## Pending features and known issues

| Area | Evidence and impact |
| --- | --- |
| Admin deployment | Confirm proxy settings and production credentials. Rate limiting is process-local. |
| Errors and search | `Subjects.jsx` shows a blank list on failure, and `Subject.jsx` reports every fetch failure as a missing subject. Earlier requests can overwrite newer search results. |
| Navigation | All five skill cards reached their detail pages in Chrome. There is no catch-all route. The Support Us footer fragment still lacks a target. |
| Metadata and previews | PYQ labels still depend on title wording. A recognized preview URL can still be blocked by its host. |
| Accessibility and upkeep | `Subject.jsx` nests a main landmark inside the app's main area. Category tabs lack arrow-key navigation and complete panel associations. `Home.jsx` contains an unused skill list and GATE import. |
| Setup and tests | Neither package defines a lint script. |

## Verification on 2026-12-16

| Check | Result and scope |
| --- | --- |
| Dependency and build checks | Both `npm ls --depth=0` checks passed. The Vite production build succeeded in a temporary directory. All server source files passed `node --check`. |
| Offline model checks | Validated 57 distinct catalog slugs derived with the seed rules, year bounds, resource defaults, title trimming, optional units, unit bounds and type restrictions. |
| In-process router checks | Synthetic login and stubbed model operations exercised subject search, detail and 404 responses, all three writes with and without credentials, invalid creation and missing update/delete targets. |
| Static React rendering | Rendered all seven routes with an in-memory router, including initial loading states. Confirmed both spellings of the years route, eleven GATE sections, six empty skill detail destinations and five missing footer targets on the home page. |

The isolated checks were one-off probes. They did not start the HTTP server, connect to MongoDB, run the seed, exercise a browser or verify third-party links and syllabus accuracy.

### Additional changes and verification on 2026-12-16

- Updated [client/src/pages/Subject.jsx](client/src/pages/Subject.jsx), [client/src/pages/Admin.jsx](client/src/pages/Admin.jsx), [client/src/resources.js](client/src/resources.js), and [client/src/index.css](client/src/index.css) in the working tree so unit containers display two per row on desktop (1 per row below 760px) and single combined PDFs can be uploaded as `All Units` (`unit: null`) and displayed in a dedicated **All Units** section.
- Updated [client/src/pages/Gate.jsx](client/src/pages/Gate.jsx) and [client/src/index.css](client/src/index.css) in the working tree so the GATE CS syllabus starts collapsed inside a single **See full syllabus** section (`gate-syllabus-toggle`) with scoped chevron rotation.
- Ran `npm --prefix client run build` after the latest changes (48 modules transformed, built cleanly).

**December 16 follow-up** — The admin year-switch fix was checked with disposable subjects in two years on December 27. A browser review of the live catalog remains open.
