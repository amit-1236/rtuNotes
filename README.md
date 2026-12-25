# Bade Bhaiya 10.com

A study portal for engineering students. Choose an academic year, find a subject, and open notes, books, previous-year question papers (PYQs), or syllabi in one place.

**React 18 · Vite 5 · Express 4 · MongoDB · Mongoose 8**

[Quick start](#quick-start) · [Content management](#content-management) · [Project structure](#project-structure) · [Contributing](#contributing)

## Features

- **Subject search** — Browse four academic years and filter subjects by name.
- **Study materials** — Search within a subject, filter by category, and find notes and books for a specific unit or the whole course.
- **Exam and career preparation** — Explore the GATE CS syllabus, skill paths, and certification platforms.
- **Admin portal** — Sign in to add or remove resource links. MongoDB stores the catalog and link metadata. Files stay with their external hosts.

> [!NOTE]
> The contact, material request, and issue report forms are available in the client. The included Express server has no `POST /api/support` handler, so local submissions cannot be delivered.

## Quick start

Use a supported Node.js LTS release with npm and a dedicated MongoDB development database. Run all commands from the repository root.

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

Set `CLIENT_URL` to the exact frontend origin, including the port. Browser requests from other origins receive 403. Login permits ten failed attempts per IP per 15 minutes per server process. Without proxy configuration, clients behind a proxy may share its limit.

The client uses `/api` by default. [Vite](client/vite.config.js) forwards those requests to port 5000 during development. If you change the API port, update the proxy target too.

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

**Update subjects.** Edit [subjects.js](server/src/data/subjects.js) and rerun the seed command. Reordering subjects preserves their slugs. Renaming a subject or changing its year can create a new slug. Existing links remain attached to the original database record, so plan their migration before making those changes.

## Project structure

| Path | Responsibility |
| --- | --- |
| [client/src/App.jsx](client/src/App.jsx) | Browser routes and shared layout |
| [client/src/pages](client/src/pages) and [components](client/src/components) | Student screens, admin portal, and reusable UI |
| [client/src/api.js](client/src/api.js) | Catalog, authentication, and resource requests |
| [client/src/config.js](client/src/config.js) and [index.css](client/src/index.css) | Branding, API base URL, and theme |
| [server/src/routes](server/src/routes) | Express request handlers |
| [server/src/models](server/src/models) | MongoDB schemas for subjects and resources |
| [server/src/middleware/auth.js](server/src/middleware/auth.js) | JWT checks for resource writes |

## Build and preview

```bash
npm --prefix client run build
npm --prefix client run preview
```

The build produces `client/dist/`. For deployment, configure the frontend host to serve `index.html` for browser routes and forward `/api` to Express. For a separate API origin, set `VITE_API_URL` to the full API base including `/api` before building and set `CLIENT_URL` to the frontend origin. Keep secrets out of client variables.

## Contributing

Review the [roadmap](ROADMAP.md) and [architecture guide](PROJECT_CONTEXT.md) before making changes. Keep each pull request focused and include the checks you ran. For UI changes, include desktop and mobile screenshots.

Run `npm --prefix server test` for isolated API tests with synthetic credentials and stubbed database I/O. Run the client build, exercise affected routes in a browser, and use `node --check` on changed server files. Use disposable records for database checks.
