# Bade Bhaiya repository guide

Bade Bhaiya helps engineering students find study materials by year and subject. The React client displays external resource links. An Express API stores their metadata and support submissions in MongoDB. Resource writes and support inbox reads require admin authentication.

## Start a session

- Read [PROGRESS.md](PROGRESS.md) for the latest handoff, [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) for architecture and contracts, and [ROADMAP.md](ROADMAP.md) for proposed priorities. Follow [client/AGENTS.md](client/AGENTS.md) for frontend work.
- Check `git status --short` and the relevant diffs before editing. Preserve unrelated work. Resolve discrepancies by checking the current source and flag any unverified behavior.
- Keep local configuration, credentials and token contents out of documentation, logs, fixtures and commits. Use synthetic data for isolated checks.

## Local development

Run commands from the repository root. Each package has its own manifest and lockfile. On a fresh checkout, run `npm --prefix client ci` and `npm --prefix server ci`. Keep dependency changes and their lockfile in the same package.

1. Configure the development database, allowed client origin, admin access and signing material privately. See `server/src/config/env.js`, `server/src/config/db.js`, `server/src/index.js`, `server/src/routes/auth.js` and `server/src/middleware/auth.js` for how the server reads configuration.
2. Start the API with `npm --prefix server run dev`. It listens after MongoDB connects. Use `npm --prefix server start` to run without watch mode.
3. Run `npm --prefix client run dev` in another terminal. Vite proxies `/api` to port 5000. Check `client/vite.config.js` and `client/src/config.js` together when changing API routing.

## Coding and data conventions

- Use JavaScript ES modules, two-space indentation for new code and functional React components. Follow nearby formatting and avoid unrelated reformatting. Use PascalCase for component files and lowercase names for helpers.
- Keep routes in `client/src/App.jsx`, screens in `client/src/pages/`, shared UI in `client/src/components/` and requests in `client/src/api.js`. Reuse the theme variables in `client/src/index.css` and check other consumers of shared selectors.
- Register public pages in [client/src/seo.js](client/src/seo.js) and check their generated HTML and sitemap entries. Keep browser-only operations out of the initial render. Verify semester links against the seeded slugs when editing the catalog.
- Mount Express routes in `server/src/index.js`. Keep handlers in `server/src/routes/` and schemas in `server/src/models/`. Preserve `requireAdmin` on resource writes. Wrap async Express 4 routes with `handle` from `server/src/middleware/errors.js`.
- Trace resource changes through the schema, handlers, client API, `Admin.jsx` and `Subject.jsx`. Check legacy records without a unit. Keep public subject slugs distinct from the database IDs used for writes.
- Keep support fields in sync across `SupportForm.jsx`, the support model and routes, and `SupportInbox.jsx`. Keep student submissions private. Use synthetic messages and contacts for tests.
- Edit the catalog in `server/src/data/subjects.js`. Confirm the intended database before running `npm --prefix server run seed`. A changed slug can create a second subject. Plan how to preserve existing resource references before renaming or moving subjects.

## Verify and hand off

- Run `npm --prefix server test` for isolated HTTP security checks with stubbed database calls. Run `npm --prefix server run test:mongo` for disposable MongoDB coverage. For server changes run `node --check <file>` on each changed file.
- For UI changes run `npm --prefix client run build` and `npm --prefix client run test:browser`, then exercise any affected routes outside the automated coverage. See [verification](README.md#verification) for Chrome and MongoDB prerequisites. The tests use temporary loopback ports. Neither package defines a lint script.
- Keep [render.yaml](render.yaml) aligned with the build commands, the `/app.html` fallback and `/api/ready`. Review both packages with `npm --prefix server audit` and `npm --prefix client audit` before a release.
- Use [the deployment check](README.md#3-test-before-inviting-students) with the intended public HTTPS addresses after deploying. It requires a year 3 subject. Keep credentials in private service settings. Verify authenticated workflows and proxy limits separately using disposable staging data.
- Maintain these four root documents in the same change as the work they describe. Update this guide for workflow or convention changes, `PROJECT_CONTEXT.md` for behavior and contracts, `PROGRESS.md` for work and verification, and `ROADMAP.md` for changed priorities or resolved items. Leave unaffected sections alone.
- Date substantive handoffs. Record checks run, their scope, remaining gaps and the next concrete step. Distinguish working-tree changes from committed work and proposals from implemented behavior. Review links and remove stale or contradictory status claims.
