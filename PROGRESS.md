# Project progress

## 2026-12-29 RTU, GATE and free course search pages

Working-tree changes after `ec33647`. Added eight RTU semester guides linked from the four years, separate GATE lectures, practice and book URLs, and direct free courses with projects for all five skill paths. The guides cover selected first-year and CSE topics. Branch, batch and elective assignments still need the student's own scheme. No database records were changed.

The client now builds public HTML with unique metadata, JSON-LD, a sitemap and robots file. The owner reported verifying the site in Google Search Console. The verification HTML matched byte for byte in both builds. The offline build produced 25 public pages. A temporary build using the public Render API read-only produced 27, including Operating System and Compiler Design. Both sets had distinct titles and descriptions, one main heading per page and matching structured URLs. The build omits empty subjects from the sitemap.

The client build, Chrome suite, seven isolated security tests and disposable MongoDB suite passed. Chrome covered head changes, old GATE links, excluded pages, support forms and admin resource editing. Checked the 25 static routes in development at 360 px dark and 1280 px light with local catalog responses. Semester links matched the seeded slugs and there was no horizontal overflow. The checks did not open external documents or test course enrolment.

Next, deploy the frontend, confirm the `/*` rewrite to `/app.html`, run the [deployment check](README.md#3-test-before-inviting-students) against the live services and [submit the sitemap](README.md#4-submit-the-production-sitemap). The change has not been deployed. Hosted routing and Google indexing remain unverified. Rebuild after adding materials to new subjects to refresh sitemap coverage.

## 2026-12-27 Browser tab icon

Added the [orange book favicon](client/public/favicon.svg) to the client entry HTML in the working tree after `a17ad26`. The production build and Chrome suite passed, including decoding the favicon from `/year/3`. In development, Chrome loaded the SVG on `/`, `/about`, `/years` and `/skills/ai-ml`. Checked its appearance at 16, 24, 32, 48 and 96 px on light and dark backgrounds.

The change is local. After the next static site deployment, check the browser tab on the hosted site.

## 2026-12-27 Launch checklist follow-up

The owner reported completing admin login and resource editing, all three support form tests, existing study link checks, production rate limiting and database backup verification. The owner will add materials for the remaining subjects later. This local handoff follows `a17ad26`.

The seven HTTP test groups, disposable MongoDB suite and Chrome workflow passed locally with synthetic data. Together they covered login, editing, all three submissions, inbox access and rate limits.

The [read-only deployment check](client/checks/deployment.js) passed on Render for health, readiness, support preflight, anonymous inbox denial, the year 3 list and a direct subject page load. The live catalog still returned 10 links across two third-year subjects out of 57 subjects total, the same counts as the earlier check. Counts alone cannot confirm which links changed.

When the owner adds a new link through the hosted admin panel, check that it opens from the subject page while signed out. No live edits or form submissions were made in this follow-up. Production rate limits, backups and external file access were not independently retested.

## 2026-12-27 Mobile Home and Skills compact layout

Added a mobile-only `@media (max-width: 600px)` block to [client/src/index.css](client/src/index.css) without modifying desktop (`> 600px`) styles or JSX:

- **Skills (`/skills`, `/skills/:skillId`):** Scoped compact 1-column cards under `.skill-section` (removed `min-height: 215px`, `min-height: 70px` description lock, `width: 90%`, and oversized grid gaps/padding).
- **Home (`/`):** Compacted `.hero` spacing and headings, arranged `.home-section .grid.four` (Academic Years and Certifications) and `.tech-skills-grid` (keeping the original `TechSkills.jsx` images at `82px` height with `object-fit: cover`) into 2-column grids, kept `.chip-logo` auto-sized so logos stay unclipped, and compacted `.gate-promo` while hiding `.gate-promo p`, `.gate-orbit`, and `.gate-float` on mobile.

`npm --prefix client run build` succeeded (`61 modules transformed`). Headless Chrome and `mongod` were not available in this environment, so `npm --prefix client run test:browser` and live mobile/desktop screenshots were not run. Next, check `/`, `/skills`, `/skills/ai-ml`, and `/years` in mobile Chrome (360 px) and desktop (1280 px) in both dark and light themes.

## 2026-12-27 Render deployment verification

Both Render services reported successful deployments for `02280ad`. [GitHub Actions](https://github.com/amit-1236/rtuNotes/actions/runs/52061661560) passed. The [deployment check](client/checks/deployment.js) passed against the public HTTPS services, including API health, database readiness, support form preflight, anonymous inbox denial, the year 3 list and direct subject navigation.

The public API returned 57 distinct subjects across years 1–4 (12, 16, 22 and 7). Ten links were visible across two subjects. Signed-out Chrome at 390 px confirmed six resources for Operating System and four for Compiler Design. External files were not opened. No credentials were used, forms submitted or data changed.

See the [launch checklist follow-up](#2026-12-27-launch-checklist-follow-up) for subsequent checks and outstanding work.

## 2026-12-27 Release checks and deployment guide

Committed in `02280ad`. [GitHub Actions](https://github.com/amit-1236/rtuNotes/actions/runs/52052933646) also passed both installs, server suites, build and Chrome for the preceding commit `ba430da`.

- Upgraded Mongoose and its MongoDB driver, React Router DOM and Vite after npm reported dependency advisories. Both full and production-only audits subsequently reported zero known vulnerabilities.
- Added a [staging checklist](README.md#render-deployment) and a [read-only deployment check](client/checks/deployment.js). The browser suite exercises it with separate loopback origins and confirms rejection of a mismatched site origin. Five malformed or missing URL combinations were rejected at the command line.
- Clean installs from the updated lockfiles, JavaScript syntax checks, all seven security groups, disposable MongoDB tests, the Vite build and the Chrome suite passed. A separate production-only API install retained 57 distinct subjects after two seeds into a new temporary database. Chrome also checked home, years, year 3 search, direct subject reload, About, GATE and all five skill card destinations. External files were outside the checks.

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
| Admin deployment | Rate limiting is process-local. Recheck proxy settings if the hosting path changes. |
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
