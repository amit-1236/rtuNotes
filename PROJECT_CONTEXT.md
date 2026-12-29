# Bade Bhaiya 10.com project context

Engineering students browse four academic years, search for a subject and open notes, books, previous-year question papers (PYQs), syllabi and other links. An admin maintains those links. The catalog organizes subjects by **year** and some materials by **unit**. Only material requests collect a semester. There is no student account model.

See [PROGRESS.md](PROGRESS.md) for verification and issues, [ROADMAP.md](ROADMAP.md) for proposals and [AGENTS.md](AGENTS.md) for development instructions.

## Stack and entry points

The repository has two independent npm packages. Both use JavaScript ES modules. Versions below come from the package lockfiles.

| Package | Dependencies | Entry points |
| --- | --- | --- |
| `client/` | React and React DOM 18.3.1, React Router DOM 7.18.8, Vite 6.4.6, React plugin 4.7.0 | `index.html` loads `src/main.jsx`, which mounts `BrowserRouter` and imports `src/index.css`. |
| `server/` | Express 4.22.3, express-rate-limit 8.7.6, Mongoose 9.13.6, MongoDB driver 7.9.1, jsonwebtoken 9.0.3, cors 2.8.6, dotenv 16.6.1 | `src/index.js` sets up CORS, JSON parsing and routers. `src/config/db.js` connects to MongoDB before the HTTP listener starts. |

The browser uses `client/src/api.js` for JSON requests. `client/src/config.js` defaults to the relative base `/api`. In development, Vite proxies that path to the local API on port 5000. Express serves API routes only. The [Render Blueprint](render.yaml) defines separate static and API services. Generated pages take priority over the fallback rewrite to `/app.html`. The client uses `VITE_API_URL` for all API calls, including support. See [deployment setup](README.md#render-deployment) for origin and proxy requirements.

## Client routes

The [HTML entry point](client/index.html) links every route to [`/favicon.svg`](client/public/favicon.svg). The favicon uses the orange book mark from [Logo.jsx](client/src/components/Logo.jsx) with a larger book for small tabs.

`client/src/App.jsx` places every route between a shared `Navbar` and `Footer`. Both use `Logo` and the branding constants. Page state lives in React hooks. Dark mode is the default. The navbar toggles light mode and saves the choice in localStorage under `bb-theme`. The client entry HTML restores it before paint. The centered navbar uses 80% of the available width. Main and footer content use 85%. Light colors apply to the navigation and main content while the footer keeps its dark palette.

| Path | Component | Behavior and data source |
| --- | --- | --- |
| `/` | `Home.jsx` | Browse RTU notes opens `/years`. The page links directly to each year, GATE sections, four certification platforms and four course previews. The embedded About section uses a secondary heading. |
| `/about` | `About.jsx` | Public About Us page linked from the header and footer. Explains the name and purpose of the project and links to `/years`, `/gate` and `/skills`. It uses a local illustration and needs no API calls. |
| `/contact`, `/request-notes`, `/report-issue` | `components/SupportForm.jsx` | Sends a contact message, material request or issue report to the support API. Reports can prefill a resource ID and URL from the query string. Drafts survive failed submissions. |
| `/years` | `components/Years.jsx` | Cards for years 1–4 show semester pairs. The router also accepts `/Years`. |
| `/year/:year` | `Subjects.jsx` | Links to two semester guides and searches the year's subjects. Ignores obsolete responses. Subject cards link by slug. |
| `/semester/:number` | `Semester.jsx` | Eight guides in [semesters.js](client/src/data/semesters.js) include a worked example, selected subject links and a syllabus reference. They cover first-year groups and CSE topics. They do not assign semesters to database records. |
| `/subject/:slug` | `Subject.jsx` | Fetches a subject and its resources together. Search and category selection then run locally. |
| `/admin` | `Admin.jsx` | After login, the Resources view resolves subject IDs to slugs for reads and refreshes after adding, editing or deleting a link. Cancel reloads the list. Changing subject or year resets editing. The support inbox filters private submissions by type. |
| `/skills`, `/skills/:skillId` | `AllSkills.jsx`, `SkillDetail.jsx` | Five skill paths in `skillsData.js`. Each has a direct free course link, a project idea and separate community resources. |
| `/gate` | `Gate.jsx` | Static GATE 2027 CS page with a collapsed “See full syllabus” accordion containing ten numbered sections plus General Aptitude, expandable topic lists and a source link. |
| `/gate/resources`, `/gate/resources/practice`, `/gate/resources/books` | `GateCse.jsx` | Lectures, practice papers and reference books have direct URLs. The router redirects the corresponding legacy `/gate#/resources` links. |

Skills, certification links and GATE topics are defined in the client. They are independent of the MongoDB catalog and require manual content updates.

### Search visibility

[seo.js](client/src/seo.js) and [PageHead.jsx](client/src/components/PageHead.jsx) supply the same metadata for static HTML and browser navigation. Public pages have canonical URLs, descriptions, social previews and JSON-LD for the site or breadcrumb trail. Admin and support forms use `noindex`. Unknown routes, missing subjects and subjects with no resources also receive `noindex` in the browser.

The [Vite build](client/vite.config.js) runs [prerender.jsx](client/src/prerender.jsx) to write route HTML, `robots.txt` and `sitemap.xml`. The canonical origin comes from `VITE_SITE_URL`, then Render's public URL, then local preview on port 4173. With an absolute API base the build reads public subjects and their resources, three detail requests at a time with a shared 90-second deadline. Only populated subjects enter the sitemap. The initial catalog includes names, slugs, years, material titles and types. Document URLs and admin data stay out of the generated catalog. The browser fetches current resources on each subject visit.

With a relative API base or an unavailable catalog the build still publishes the static guides, skills and GATE pages. Rebuild after catalog changes to refresh static content. See [sitemap submission](README.md#4-submit-the-production-sitemap).

### About Us illustration

The built-in image generator produced the [study illustration](client/public/about-study.webp). It is stored as a transparent WebP. The final prompt was

> Wide transparent cutout for a dark aubergine About Us page. Two Indian engineering students in their early twenties, a friendly senior in an orange hoodie and a classmate with glasses in lilac, lean over a shared notebook beside a laptop and textbooks. Warm editorial illustration with expressive faces, midnight ink outlines, textured shadows and coral highlights. A few fine hand-drawn engineering doodles float above them. Compact, complete silhouette, no scenery, words or logos.

### Following a subject request

1. A student on `/year/3` types “cloud”. `Subjects.jsx` calls `getSubjects`, which requests `GET /api/subjects?year=3&q=cloud`. The server filters subject names and returns matching documents.
2. With the seeded catalog, selecting Cloud Computing opens `/subject/3-cloud-computing`. The `getSubject` helper requests `GET /api/subjects/3-cloud-computing`.
3. The API resolves the slug to a subject, queries resources by that subject's ID and returns both results. `Subject.jsx` groups them for display. Opening a resource sends the browser to the external host.

## Persistence and catalog identity

The Mongoose models live in `server/src/models/`. A subject can have many resources. The public URL uses the subject slug, while each resource stores the subject's MongoDB `_id`.

| Model | Fields and constraints |
| --- | --- |
| `Subject` | Required strings `name` and `slug`. The schema declares a unique index on `slug`. Required numeric `year` has minimum 1 and maximum 4. Numeric `order` defaults to 0. |
| `Resource` | Required `subject` ObjectId referencing `Subject`, trimmed required string `title`, required string `url`. Optional numeric `unit` accepts 1–5. `type` accepts `notes` (default), `book`, `pyq`, `syllabus` or `link`. Mongoose adds `createdAt` and `updatedAt`. |
| `Support` | Timestamped contact, request and report records with an index on type and descending ID. Contact details and messages are private. No automatic expiry, email or attachment storage. |

`server/src/data/subjects.js` contains 57 seed entries across years 1–4 (12, 16, 22 and 7 respectively). These counts describe the source catalog. The live database can differ.

`server/src/seed.js` lowercases names, expands ampersands to “and”, normalizes separators to hyphens and prefixes the year. For example, Cloud Computing becomes `3-cloud-computing`. Each upsert matches the slug and stores the zero-based array position as `order`. Reordering keeps the same identity. A change that generates a new slug leaves the old document and its resource references in place. Seeding neither removes obsolete subjects nor populates resources.

## HTTP API

Startup requires the five nonempty database, origin, admin and signing settings in [README.md](README.md). Only the configured browser origin is allowed. Requests without an Origin header still require authorization for resource writes and inbox reads. The JSON limit is 32 KiB. Invalid input returns 400, oversized bodies 413 and unexpected failures a generic 500 JSON message.

Liveness and readiness handlers live in `server/src/index.js`. Other paths map to `auth.js`, `subjects.js`, `resources.js` and `support.js` in `server/src/routes/`.

| Method and path | Access | Request and current response |
| --- | --- | --- |
| `GET /api/health` | Public | Returns `{ ok: true }`. It does not query MongoDB. |
| `GET /api/ready` | Public | Returns 200 when Mongoose reports a connected state and 503 otherwise. It does not perform a query. |
| `POST /api/auth/login` | Public | Compares submitted admin credentials with private server configuration. Returns a signed JWT on success or 401 on mismatch. Ten failed attempts per IP in 15 minutes trigger 429. Counters are local to the process. |
| `GET /api/auth/session` | Admin | Returns `{ ok: true }` for an authorized session. |
| `GET /api/subjects` | Public | Optional `year` accepts 1–4. Optional `q` (up to 150 characters) matches escaped, case-insensitive name text. Returns an array sorted by year, then order, ascending. |
| `GET /api/subjects/:slug` | Public | Returns `{ subject, resources }` with newest resources first, omitting legacy links that fail HTTP(S) URL validation, or 404 for an unknown slug. |
| `POST /api/resources` | Admin | Returns the created document with 201. |
| `PUT /api/resources/:id` | Admin | Validates the merged document and returns it after saving. Missing records return 404. A stale edit returns 409. |
| `DELETE /api/resources/:id` | Admin | Returns `{ ok: true }` on deletion or 404 if missing. |
| `POST /api/support` | Public | JSON only. Stores a validated submission and returns 201 with `{ ok: true }`. Ten attempts per IP per 15 minutes per server process, then 429. |
| `GET /api/support` | Admin | Returns `{ items, next }` with up to 20 records in descending ID order. Optional `type` filters the list. Pass the last page's `next` as `before` for older entries. A null cursor ends the list. |

Resource writes accept `subject` (existing subject ID), `title` (up to 300 characters), `url` (absolute HTTP or HTTPS without credentials, up to 4096 characters), `type` and `unit`. Only notes and books accept numbered units. Omitted units and explicit null remain distinct. The editor preserves absent units with **From title**. PUT also accepts a nonnegative integer `version` as a precondition. The dashboard sends the displayed resource's `__v` to detect stale drafts, and Mongoose checks for changes during save.

### Support submissions

All modes require a string `type` and a nonblank `message` of at most 3,000 characters. The API rejects unknown fields and fields for other modes. See [Support.js](server/src/models/Support.js) for string limits and allowed issue types.

- `contact` requires `name`, `email` and a free-text `subject`.
- `request` adds required `university`, `branch`, integer `semester` (1–8) and `resourceType` (`Notes`, `PYQ` or `Syllabus`) to the contact fields.
- `report` requires `issueType`. Optional fields are `email`, a 24-digit hexadecimal `resourceId` and a credential-free HTTP(S) `resourceUrl`. The inbox renders the submitted URL as text.

### Authentication and authorization

Login issues a seven-day JWT with an admin role. The admin page verifies a saved token with the session endpoint before showing the panel. Only the session check, resource writes and inbox reads send bearer credentials. Logout or a rejected admin session clears the stored token and unmounts the panel. Changing years resets the selected subject and resource list. There is no refresh or server-side revocation endpoint.

All three resource write routes run `server/src/middleware/auth.js`. It requires a valid HS256 bearer JWT with an expiry (401 on failure) and the admin role (403 otherwise). Public reads need no login. There is no database-backed user management.

## How stored resources appear

- **Notes and books** render unit containers two per row on wider screens (stacking on mobile) and group by unit, placing whole-subject materials first in an “All Units” section. `client/src/resources.js` prefers a valid stored unit (`1`–`5`), treats an explicit `null` unit as unassigned, and falls back to a single-unit title such as “Unit 3 Notes” only when `unit` is absent and the title does not indicate multiple or all units. The admin form displays the unit selector only for notes and books and defaults to “All Units / Complete Notes”, sending `null` when unselected or for other types.
- **Previews** use lazy iframes for recognized Drive file links and URLs with a PDF path. Other links get a placeholder. The original URL remains available. The external host controls access, embedding and download behavior. The API stores metadata and has no binary upload or file-serving handler.
- **PYQs** show the first standalone 19xx or 20xx year in the title. Supplementary and back-paper keywords change the default Regular label. These are display heuristics. The Download link opens the supplied URL.
- **Other** groups syllabi, generic links and unrecognized types. Search matches title and stored type across the selected category. Tab totals count the full response before text filtering.
