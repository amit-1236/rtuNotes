# Bade Bhaiya 10.com

A study portal for engineering students. Choose an academic year, find a subject, and open notes, books, previous-year question papers (PYQs), or syllabi in one place.

**React 18 · Vite 6 · Express 4 · MongoDB · Mongoose 9**

[Quick start](#quick-start) · [Content management](#content-management) · [Project structure](#project-structure) · [Render deployment](#render-deployment) · [Verification](#verification) · [Contributing](#contributing)

## Features

- **RTU notes** — Browse four B.Tech years, follow eight semester revision guides and search subjects by name.
- **Study materials** — Search within a subject, filter by category, and find notes and books for a specific unit or the whole course.
- **Exam and career preparation** — Explore the GATE CS syllabus, lectures, PYQs and books. Find free courses and projects across five tech skills.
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

The build produces `client/dist/`. Serve each route's generated `index.html` first and rewrite unmatched browser routes to `/app.html`. Forward `/api` to Express for same-origin hosting. For a separate API origin, set `VITE_API_URL` to the full API base including `/api` before building and set `CLIENT_URL` to the frontend origin. Keep secrets out of client variables.

## Render deployment

Start with **staging**, a hosted copy for testing with fake data. Anyone with its public URL may be able to visit it. You need the GitHub repository, a Render account and a MongoDB database. Render gives the site an [HTTPS address](https://render.com/docs/static-sites), so a custom domain can wait.

| Part | What it does | Where it runs |
| --- | --- | --- |
| Website | Shows the pages students open | Render static site, built from `client/` |
| API | Handles searches, admin access and forms | Render web service, built from `server/` |
| Database | Keeps subjects, resource links and private support messages | MongoDB, for example Atlas |

### 1. Prepare a test database and release

1. Push the reviewed changes to GitHub. Check that **Actions → Portal checks** passed for the exact commit you want to deploy. Render reads the repository, so local changes stay on your machine.
2. In [MongoDB Atlas](https://www.mongodb.com/docs/atlas/connect-to-cluster/), create a separate staging database and a database user with read/write access only to that database. Under **Connect → Drivers**, copy the connection string privately. Include the database name between the host's slash and any `?` options. Keep a separate database and credentials for production.
3. In [Render](https://render.com/docs/infrastructure-as-code), choose **New → Blueprint**, connect the repository, select your branch and review [render.yaml](render.yaml). It defines both services and their build commands. It leaves database creation and seeding to you.

### 2. Connect the three parts

Enter these settings in Render's setup prompts. The two example addresses below deliberately do not resolve. If Render has yet to assign URLs, use these placeholders temporarily and replace both before using the site.

| Render service | Setting | What to enter |
| --- | --- | --- |
| API | `MONGO_URI` | Private connection string for the chosen database |
| API | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin login and a unique password of at least 12 characters. These are separate from your database login. |
| API | `CLIENT_URL` | Website address only, e.g. `https://site.example.invalid` |
| API | `TRUST_PROXY_HOPS` | Start with `0` for setup. Verify the actual [proxy path](https://expressjs.com/en/guide/behind-proxies.html) before opening access. |
| Static site | `VITE_API_URL` | API address ending in `/api`, e.g. `https://api.example.invalid/api` |
| Static site | `VITE_SITE_URL` | Optional public HTTPS website origin for a custom domain. Render supplies [`RENDER_EXTERNAL_URL`](https://render.com/docs/environment-variables) for its own domain. |

Render generates `JWT_SECRET` for the API. The Blueprint also sets production mode and Node 22. Everything in the browser build is public. Keep passwords, database URLs and signing keys out of the client, Git and chat.

1. Select **Deploy Blueprint**. On the API service, open **Connect → Outbound**. Add the [listed IP ranges](https://render.com/docs/outbound-ip-addresses) to the Atlas IP access list. These ranges are shared, so keep database access restricted to the application user. The first API start can fail while this access is missing.
2. Copy the actual HTTPS addresses from Render. Save the correct `CLIENT_URL` on the API and redeploy it. Save the correct `VITE_API_URL` on the static site and rebuild it. Repeat when the domain changes. The Blueprint disables automatic service deploys for ordinary code pushes.
3. For a **new, empty** staging database, use a machine with database access and the server dependencies installed. Set `MONGO_URI` privately for that session. Confirm it names the staging database before running `npm --prefix server run seed` once from the repository root. This command otherwise uses the local `server/.env` setting. Remove temporary IP access afterwards.
4. The seed adds 57 subjects and **zero study links**. Use [Admin](#content-management) to add links. For an existing catalog, back it up first and keep subject IDs intact when migrating resources.

### 3. Test before inviting students

After [installing the client and Chrome](#verification), run this from the repository root with your two real public addresses. The first argument matches `CLIENT_URL`, the second matches `VITE_API_URL`.

```bash
npm --prefix client run check:deployment -- https://site.example.invalid https://api.example.invalid/api
```

The [read-only check](client/checks/deployment.js) tests API health, database readiness, browser permission to submit a form, anonymous inbox denial, robots and sitemap URLs, canonical HTML on four routes, the year 3 list and a direct subject page load. It needs at least one year 3 subject. It uses no credentials and submits no data.

- **On staging**, sign in at `/admin`, add and edit a test link, open it in a signed-out browser, then remove it. Send a fake message through each form and confirm all three appear in the private inbox.
- **Check rate limits** on staging. Confirm how many trusted proxies sit between Express and each visitor before setting `TRUST_PROXY_HOPS`. Verify the login and support limits from two separate networks. A limit reached on one should leave the other usable. Keep one API process until counters are shared.
- **Before launch**, choose an always-on API plan for predictable access. The [free API](https://render.com/docs/free) sleeps after 15 idle minutes and can take about a minute to wake. Arrange [database backups](https://www.mongodb.com/docs/atlas/backup-restore-cluster/), test a restore to a separate database and decide who deletes old support messages and when. The app has no automatic expiry.
- **For production**, use the tested commit, production credentials and the final URLs. Repeat the read-only check and open representative study links while signed out. Keep the last working release available to redeploy if a check fails.

### 4. Submit the production sitemap

1. Deploy the static site with the API available. Check that the final Render rewrite sends `/*` to `/app.html`. The Blueprint includes this change. If you manage rules manually, update the old `/index.html` fallback once the new build is live.
2. Run the deployment check above and open `/sitemap.xml` on the production site. Check the host, a semester guide, a GATE resource page and a course. Keep the existing Google verification file in `client/public/`.
3. In the verified Google Search Console property, open [Sitemaps](https://support.google.com/webmasters/answer/7451001) and submit `sitemap.xml`. Inspect representative URLs after deployment. Submitting a sitemap does not guarantee indexing.

Resource edits appear through the live API. Rebuild the static site after adding materials to new subjects or removing their last files to refresh the prerendered titles and sitemap. If the build reports missing catalog data, check the API and rebuild.

## Verification

Install both packages with development dependencies. The [CI workflow](.github/workflows/checks.yml) runs the same checks on pushes and pull requests.

```bash
npm --prefix server test
npm --prefix server run test:mongo
npm --prefix client run build
npm --prefix client run test:browser
```

The first suite stubs database calls. The MongoDB and browser suites start temporary loopback services with synthetic credentials and their own database. They ignore the configured database URI. The first run may download MongoDB, or you can set [`MONGOMS_SYSTEM_BINARY`](https://typegoose.github.io/mongodb-memory-server/docs/api/config-options/) to a compatible local executable. The browser check builds into a temporary directory and uses installed Google Chrome or the Chromium executable specified by `CHROME_PATH`. It exercises the deployment check locally. A standalone client build with an absolute `VITE_API_URL` reads that API's public subject catalog. Leave it unset for an offline build.

Review current dependency advisories separately with `npm --prefix server audit` and `npm --prefix client audit`.

## Contributing

Review the [roadmap](ROADMAP.md) and [architecture guide](PROJECT_CONTEXT.md) before making changes. Keep each pull request focused and include the checks you ran. For UI changes, include desktop and mobile screenshots.

Run the [verification checks](#verification), exercise affected routes in a browser and use `node --check` on changed server files. Use disposable records for database checks.
