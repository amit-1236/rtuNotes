# Project progress

## 2026-12-26 API and admin security

Working tree only. Added startup checks, login throttling, strict admin sessions, restricted origins, shared write validation and JSON error handling. The admin client verifies saved sessions, clears rejected sessions and ignores stale year and subject responses.

The client build and server syntax checks passed. Five HTTP test groups used synthetic credentials, real Mongoose validation and stubbed database calls. Chrome with simulated responses verified login, a delayed two-year switch, legacy unit display, a rejected delete and session cleanup. Read-only local API checks returned 200 for health and year 3 subjects and 401 for an anonymous session. No seed or live database writes were performed.

Next, run disposable MongoDB write checks and confirm the hosted origin and proxy topology before deployment.

## 2026-12-26 Wider layout

Working tree only. Centered the navbar at 80% and main and footer content at 85%. Removed the nested subject and home skill grid width caps. The production build passed. Chrome confirmed the requested widths and no horizontal page overflow in both themes on the nine routes listed below at 320, 360, 390, 461, 561, 801, 961 and 1600 px. Populated subject pages still need a development data check.

## 2026-12-26 Theme switch

Working tree only. Added a persistent navbar theme switch, a cream light palette and a two-row navigation layout through 960 px. The client build passed. Chrome verified the dark default, switching both ways, persistence across page loads and unchanged footer background. Checked navigation and main widths at 320, 390, 801 and 1320 px on home, years, about, admin login, GATE, skills and all three support routes. Next, review populated subject and signed-in admin screens with development data.

## 2026-12-26 README refresh

Working tree only. Updated the GitHub overview, setup, catalog guidance and build instructions. Checked relative links and command names against the repository. Next, verify the setup with a fresh checkout and a disposable database.

## 2026-12-25 About Us

Added [About.jsx](client/src/pages/About.jsx) at `/about` in the working tree, with an original illustration, responsive layout and links from the header and footer. The page explains the project's purpose and points students to the year selector, GATE CS and tech skills.

The client production build passed. Headless Chrome checked eight viewport widths from 320 to 1440 px, the page title, header and footer navigation, keyboard focus, scrolling and all three study destinations. These checks covered client navigation only. The remaining footer task is to give Support Us a destination or hide the link.

## 2026-12-25 support forms

Working tree only. Styled all three existing support routes with the shared dark theme and responsive fields. The client build passed. Headless Chrome confirmed field positions and no horizontal overflow at 360 and 1280 px on each route. Delivery remains untested. Next, confirm the intended support endpoint before testing submissions.

## Previous review

**Last reviewed 2026-12-16** on `main` at `327cd56`, including local changes. This snapshot describes the checked-out source. Deployment and live data have not been verified.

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
- **Resource management** includes admin login and logout, listing a subject's links, adding links and deleting them. The API also exposes an update operation.
- **Catalog and API** include subject upserts, Mongoose models, public read handlers, a health route and JWT middleware on writes.
- **Learning content** includes certification links, a skills preview and listing, and a static GATE CS outline.

## Pending features and known issues

| Area | Evidence and impact |
| --- | --- |
| Admin deployment | Confirm proxy settings and production credentials. Rate limiting is process-local. The admin UI has no edit action or PUT helper. |
| Errors and search | `Subjects.jsx` shows a blank list on failure, and `Subject.jsx` reports every fetch failure as a missing subject. Earlier requests can overwrite newer search results. |
| Navigation | The skill detail route now exists. Card destinations still need browser checks. There is no catch-all route. The Support Us footer fragment still lacks a target. |
| Metadata and previews | PYQ labels still depend on title wording. A recognized preview URL can still be blocked by its host. |
| Accessibility and upkeep | `Subject.jsx` nests a main landmark inside the app's main area. Category tabs lack arrow-key navigation and complete panel associations. `Home.jsx` contains an unused skill list and GATE import. |
| Setup and tests | The client lacks automated tests and neither package defines a lint script. No CI workflow is checked in. |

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

**December 16 follow-up** — Exercise `/subject/3-compiler-design`, `/admin`, and `/gate` in the browser against the running dev server and MongoDB, and reproduce the admin year-switch issue with disposable records in two years.
