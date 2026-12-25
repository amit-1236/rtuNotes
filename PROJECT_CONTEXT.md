# Bade Bhaiya 10.com project context

Engineering students browse four academic years, search for a subject and open notes, books, previous-year question papers (PYQs), syllabi and other links. An admin maintains those links. The data model organizes subjects by **year** and some materials by **unit**. There is no semester field or student account model.

See [PROGRESS.md](PROGRESS.md) for verification and issues, [ROADMAP.md](ROADMAP.md) for proposals and [AGENTS.md](AGENTS.md) for development instructions.

## Stack and entry points

The repository has two independent npm packages. Both use JavaScript ES modules. Versions below come from the package lockfiles.

| Package | Dependencies | Entry points |
| --- | --- | --- |
| `client/` | React and React DOM 18.3.1, React Router DOM 6.30.6, Vite 5.4.21, React plugin 4.7.0 | `index.html` loads `src/main.jsx`, which mounts `BrowserRouter` and imports `src/index.css`. |
| `server/` | Express 4.22.3, express-rate-limit 8.7.6, Mongoose 8.24.8, jsonwebtoken 9.0.3, cors 2.8.6, dotenv 16.6.1 | `src/index.js` sets up CORS, JSON parsing and routers. `src/config/db.js` connects to MongoDB before the HTTP listener starts. |

The browser uses `client/src/api.js` for JSON requests. `client/src/config.js` defaults to the relative base `/api`. In development, Vite proxies that path to the local API on port 5000. Express serves API routes only. A separate production host would need to serve the client build, handle direct navigation to browser routes and make the API reachable. No deployment setup is checked in.

## Client routes

`client/src/App.jsx` places every route between a shared `Navbar` and `Footer`. Both use `Logo` and the branding constants. Page state lives in React hooks. Dark mode is the default. The navbar toggles light mode and saves the choice in localStorage under `bb-theme`. The client entry HTML restores it before paint. The centered navbar uses 80% of the available width. Main and footer content use 85%. Light colors apply to the navigation and main content while the footer keeps its dark palette.

| Path | Component | Behavior and data source |
| --- | --- | --- |
| `/` | `Home.jsx` | Start Exploring opens year 3. The page reuses `YearCards`, promotes GATE, links to four certification platforms with logos from `client/public/logos/`, and renders four `TechSkills` previews. |
| `/about` | `About.jsx` | Public About Us page linked from the header and footer. Explains the name and purpose of the project and links to `/years`, `/gate` and `/skills`. It uses a local illustration and needs no API calls. |
| `/contact`, `/request-notes`, `/report-issue` | `components/SupportForm.jsx` | Shared responsive form for messages, material requests and issue reports. The client posts to `/api/support` by default. The local Express app has no matching handler. |
| `/Years` | `components/Years.jsx` | Renders cards for years 1–4 from client configuration. Links using lowercase `/years` also match. |
| `/year/:year` | `Subjects.jsx` | Fetches on year or search text changes. Subject cards link by slug. |
| `/subject/:slug` | `Subject.jsx` | Fetches a subject and its resources together. Search and category selection then run locally. |
| `/admin` | `Admin.jsx` | Shows login or the resource form and list. Reads subjects by year, resolves the selected ID to a slug for retrieval, and refreshes the list after adding or deleting a link. |
| `/skills` | `AllSkills.jsx` | Six static skill cards with tags and levels. Detail links use `/skills/:skillId` and `SkillDetail.jsx` looks up the selected path in `skillsData.js`. |
| `/gate` | `Gate.jsx` | Static GATE 2027 CS page with a collapsed “See full syllabus” accordion containing ten numbered sections plus General Aptitude, expandable topic lists and a source link. |

Skills, certification links and GATE topics are defined in the client. They are independent of the MongoDB catalog and require manual content updates.

### About Us illustration

The built-in image generator produced the [study illustration](client/public/about-study.webp). It is stored as a transparent WebP. The final prompt was

> Wide transparent cutout for a dark aubergine About Us page. Two Indian engineering students in their early twenties, a friendly senior in an orange hoodie and a classmate with glasses in lilac, lean over a shared notebook beside a laptop and textbooks. Warm editorial illustration with expressive faces, midnight ink outlines, textured shadows and coral highlights. A few fine hand-drawn engineering doodles float above them. Compact, complete silhouette, no scenery, words or logos.

### Following a subject request

1. A student on `/year/3` types “cloud”. `Subjects.jsx` calls `getSubjects`, which requests `GET /api/subjects?year=3&q=cloud`. The server filters subject names and returns matching documents.
2. With the seeded catalog, selecting Cloud Computing opens `/subject/3-cloud-computing`. The `getSubject` helper requests `GET /api/subjects/3-cloud-computing`.
3. The API resolves the slug to a subject, queries resources by that subject's ID and returns both results. `Subject.jsx` groups them for display. Opening a resource sends the browser to the external host.

## Persistence and catalog identity

The two Mongoose models live in `server/src/models/`. A subject can have many resources. The public URL uses the subject slug, while each resource stores the subject's MongoDB `_id`.

| Model | Fields and constraints |
| --- | --- |
| `Subject` | Required strings `name` and `slug`. The schema declares a unique index on `slug`. Required numeric `year` has minimum 1 and maximum 4. Numeric `order` defaults to 0. |
| `Resource` | Required `subject` ObjectId referencing `Subject`, trimmed required string `title`, required string `url`. Optional numeric `unit` accepts 1–5. `type` accepts `notes` (default), `book`, `pyq`, `syllabus` or `link`. Mongoose adds `createdAt` and `updatedAt`. |

`server/src/data/subjects.js` contains 57 seed entries across years 1–4 (12, 16, 22 and 7 respectively). These counts describe the source catalog. The live database can differ.

`server/src/seed.js` lowercases names, expands ampersands to “and”, normalizes separators to hyphens and prefixes the year. For example, Cloud Computing becomes `3-cloud-computing`. Each upsert matches the slug and stores the zero-based array position as `order`. Reordering keeps the same identity. A change that generates a new slug leaves the old document and its resource references in place. Seeding neither removes obsolete subjects nor populates resources.

## HTTP API

Startup requires the five nonempty database, origin, admin and signing settings in [README.md](README.md). Only the configured browser origin is allowed. Requests without an Origin header still require authorization for writes. The JSON limit is 32 KiB. Invalid input returns 400, oversized bodies 413 and unexpected failures a generic 500 JSON message.

The health handler lives in `server/src/index.js`. Other paths map to `auth.js`, `subjects.js` and `resources.js` in `server/src/routes/`.

| Method and path | Access | Request and current response |
| --- | --- | --- |
| `GET /api/health` | Public | Returns `{ ok: true }`. It does not query MongoDB. |
| `POST /api/auth/login` | Public | Compares submitted admin credentials with private server configuration. Returns a signed JWT on success or 401 on mismatch. Ten failed attempts per IP in 15 minutes trigger 429. Counters are local to the process. |
| `GET /api/auth/session` | Admin | Returns `{ ok: true }` for an authorized session. |
| `GET /api/subjects` | Public | Optional `year` accepts 1–4. Optional `q` (up to 150 characters) matches escaped, case-insensitive name text. Returns an array sorted by year, then order, ascending. |
| `GET /api/subjects/:slug` | Public | Returns `{ subject, resources }` with newest resources first, omitting legacy links that fail HTTP(S) URL validation, or 404 for an unknown slug. |
| `POST /api/resources` | Admin | Returns the created document with 201. |
| `PUT /api/resources/:id` | Admin | Validates the merged document and returns it after saving. Missing records return 404. No client edit flow exists. |
| `DELETE /api/resources/:id` | Admin | Returns `{ ok: true }` on deletion or 404 if missing. |

Writes accept only `subject` (existing subject ID), `title` (up to 300 characters), `url` (absolute HTTP or HTTPS without credentials, up to 4096 characters), `type` and `unit`. Only notes and books accept numbered units. Omitted units and explicit null remain distinct. Updates use optimistic concurrency and return 409 for version conflicts.

### Authentication and authorization

Login issues a seven-day JWT with an admin role. The admin page verifies a saved token with the session endpoint before showing the panel. Only the session check and writes send bearer credentials. Logout or a rejected admin session clears the stored token and unmounts the panel. Changing years resets the selected subject and resource list. There is no refresh or server-side revocation endpoint.

All three resource write routes run `server/src/middleware/auth.js`. It requires a valid HS256 bearer JWT with an expiry (401 on failure) and the admin role (403 otherwise). Public reads need no login. There is no database-backed user management.

## How stored resources appear

- **Notes and books** render unit containers two per row on wider screens (stacking on mobile) and group by unit, placing whole-subject materials first in an “All Units” section. `client/src/resources.js` prefers a valid stored unit (`1`–`5`), treats an explicit `null` unit as unassigned, and falls back to a single-unit title such as “Unit 3 Notes” only when `unit` is absent and the title does not indicate multiple or all units. The admin form displays the unit selector only for notes and books and defaults to “All Units / Complete Notes”, sending `null` when unselected or for other types.
- **Previews** use lazy iframes for recognized Drive file links and URLs with a PDF path. Other links get a placeholder. The original URL remains available. The external host controls access, embedding and download behavior. The API stores metadata and has no binary upload or file-serving handler.
- **PYQs** show the first standalone 19xx or 20xx year in the title. Supplementary and back-paper keywords change the default Regular label. These are display heuristics. The Download link opens the supplied URL.
- **Other** groups syllabi, generic links and unrecognized types. Search matches title and stored type across the selected category. Tab totals count the full response before text filtering.
