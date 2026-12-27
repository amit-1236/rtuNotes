# Bade Bhaiya 10.com

A study portal for engineering students. Choose an academic year, find a subject, and open notes, books, previous-year question papers (PYQs), or syllabi in one place.

**React 18 · Vite 5 · Express 4 · MongoDB · Mongoose 8**

[Quick start](#quick-start) · [Content management](#content-management) · [Project structure](#project-structure) · [Contributing](#contributing)

## Features

- **Subject search** — Browse four academic years and filter subjects by name.
- **Study materials** — Search within a subject, filter by category, and find notes and books for a specific unit or the whole course.
- **Exam and career preparation** — Explore the GATE CS syllabus, skill paths, and certification platforms.
- **Admin portal** — Sign in to add, edit or remove resource links. MongoDB stores the catalog and link metadata. Files stay with their external hosts.
- **Student support** — Contact messages, material requests and issue reports go to the admin's support inbox in MongoDB. Delivery does not require an email provider.

## Quick start

Use Node.js 22 with npm and a dedicated MongoDB development database. Run all commands from the repository root.

### 1. Install dependencies

```bash
npm --prefix client ci
npm --prefix server ci
```

### 2. Configure the API

Create `server/.env` locally. Use one `NAME=value` entry per line and keep the file out of version control.

| Variable | Value |
| --- | --- |
| `MONGO_URI` | Connection string including the development database name |
| `CLIENT_URL` | Browser origin, typically `http://localhost:5173` |
| `ADMIN_EMAIL` | Email for the local admin account |
| `ADMIN_PASSWORD` | Unique password, at least 12 characters in production |
| `JWT_SECRET` | Independent random signing secret, at least 32 characters in production |
| `NODE_ENV` | Set to `production` on the host to enforce minimum credential lengths |
| `TRUST_PROXY_HOPS` | Optional, defaults to zero. Set only after confirming the number of trusted reverse proxies on every request path. |
| `PORT` | Optional API port, defaults to `5000` |

Set `CLIENT_URL` to the exact frontend origin, including the port. Browser requests from other origins receive 403. Login and support have separate limits per IP and server process. Each 15-minute window permits ten failed logins and ten support attempts. Clients behind a proxy may share its limit if the API cannot identify their individual addresses.

The client uses `/api` by default. [Vite](client/vite.config.js) forwards those requests to port 5000 during development. If you change the API port, update the proxy target too. If an older build used `VITE_BASE_URL` for support, migrate to the shared `VITE_API_URL` with the `/api` suffix.

### 3. Populate the subject catalog

Confirm that `MONGO_URI` points to your development database before running the seed command. It creates or updates subjects by slug.

```bash
npm --prefix server run seed
```

A fresh database will now have subjects. Resource lists stay empty until an admin adds links.

### 4. Start both services

Start the API in one terminal. It begins listening once MongoDB connects.

```bash
npm --prefix server run dev
```

Start the client in a second terminal.

```bash
npm --prefix client run dev
```

Open [the portal](http://localhost:5173) or use the URL printed by Vite. Check [API health](http://localhost:5000/api/health) for `{"ok":true}`, then open [Years](http://localhost:5173/years) and select a year to verify the catalog.

## Content management

**Add your first resource.** Sign in at [Admin](http://localhost:5173/admin), select a year and subject, then enter the material type, title, and external link. For notes and books, choose a unit or **All Units**. Open the public subject page and check that the link works for a student without admin access.

**Edit a resource.** Choose **Edit** beside its title, then **Save changes**. Older links can keep **From title** for their unit. If another edit takes precedence, copy any draft text you need, then choose **Cancel** to reload the list. Changing year or subject also discards the draft.

**Review support.** Open **Support inbox** in Admin. Filter by submission type and use **Older** or **Newer** to move between pages. Reports may be anonymous. Only the admin can read submissions through the API. Treat reported URLs as untrusted text. There is no automatic email delivery, screenshot upload or expiry.

**Update subjects.** Edit [subjects.js](server/src/data/subjects.js) and rerun the seed command. Reordering subjects preserves their slugs. Renaming a subject or changing its year can create a new slug. Existing links remain attached to the original database record, so plan their migration before making those changes.

## Project structure

| Path | Responsibility |
| --- | --- |
| [client/src/App.jsx](client/src/App.jsx) | Browser routes and shared layout |
| [client/src/pages](client/src/pages) and [components](client/src/components) | Student screens, admin portal, and reusable UI |
| [client/src/api.js](client/src/api.js) | Catalog, authentication, resource and support requests |
| [client/src/config.js](client/src/config.js) and [index.css](client/src/index.css) | Branding, API base URL, and theme |
| [server/src/routes](server/src/routes) | Express request handlers |
| [server/src/models](server/src/models) | MongoDB schemas for subjects, resources and support submissions |
| [server/src/middleware/auth.js](server/src/middleware/auth.js) | JWT checks for resource writes and private inbox reads |

## Build and preview

```bash
npm --prefix client run build
npm --prefix client run preview
```

The build produces `client/dist/`. For deployment, configure the frontend host to serve `index.html` for browser routes and forward `/api` to Express. For a separate API origin, set `VITE_API_URL` to the full API base including `/api` before building and set `CLIENT_URL` to the frontend origin. Keep secrets out of client variables.

## Render deployment

The [Blueprint](render.yaml) prepares a static client and a single free API instance for a pilot. It uses separate origins and manual deploys. It does not provision MongoDB or run the seed. The [free service](https://render.com/docs/free) can take about a minute to wake. Choose an always-on API plan in the [Blueprint settings](https://render.com/docs/blueprint-spec) for production.

1. Prepare a dedicated database with restricted access. Confirm the target and backup plan before importing the catalog. Decide who will review submissions and how long to retain students' contact details.
2. In Render, select the repository and Blueprint. Provide the production database URI, admin email and unique password through the private setup prompts. Render generates the independent signing secret. Confirm the proxy path before setting `TRUST_PROXY_HOPS`. Use zero until the trusted hop count is known.
3. Use the static site's exact HTTPS origin for `CLIENT_URL` and the API's HTTPS origin followed by `/api` for `VITE_API_URL`. Verify both against the assigned hostnames. If either changes, update the service settings, restart the API and rebuild the client. The frontend API address is public.
4. Check `/api/health` and `/api/ready` on the API host. Readiness returns 503 when Mongoose is disconnected. Reload a nested subject route on the static host. Check the catalog, login, inbox permissions and form delivery with disposable staging data. Verify throttling through the actual proxy before opening access. Use a shared rate-limit store before scaling to multiple API processes.

## Verification

Install both packages with development dependencies. The [CI workflow](.github/workflows/checks.yml) runs the same checks on pushes and pull requests.

```bash
npm --prefix server test
npm --prefix server run test:mongo
npm --prefix client run build
npm --prefix client run test:browser
```

The first suite stubs database calls. The MongoDB and browser suites start temporary loopback services with synthetic credentials and their own database. They ignore the configured database URI. The first run may download MongoDB, or you can set [`MONGOMS_SYSTEM_BINARY`](https://typegoose.github.io/mongodb-memory-server/docs/api/config-options/) to a compatible local executable. The browser check builds into a temporary directory and uses installed Google Chrome or the Chromium executable specified by `CHROME_PATH`.

## Contributing

Review the [roadmap](ROADMAP.md) and [architecture guide](PROJECT_CONTEXT.md) before making changes. Keep each pull request focused and include the checks you ran. For UI changes, include desktop and mobile screenshots.

Run the [verification checks](#verification), exercise affected routes in a browser and use `node --check` on changed server files. Use disposable records for database checks.
