# Repository Guidelines

## Project Structure & Module Organization

This repository is the React client for the Bade Bhaiya application. `src/` contains the app entry point (`main.jsx`), route composition (`App.jsx`), API/config helpers, page components in `src/pages/`, shared UI in `src/components/`, and global styles in `src/index.css`. Static images and logos belong in `public/` (currently `public/logos/`). The Vite configuration is in `vite.config.js`; it proxies `/api` requests to the local backend at `http://localhost:5000`.

## Build, Test, and Development Commands

Run commands from the client directory:

- `npm ci` installs dependencies from `package-lock.json`.
- `npm run dev` starts the Vite development server with hot reload.
- `npm run build` creates the production bundle in `dist/`.
- `npm run preview` serves the production build locally after `npm run build`.
- `npm run test:browser` builds a temporary production client and exercises it in Chrome with a separate local API and disposable MongoDB. Install both packages first. See [verification](../README.md#verification).

No lint script is defined. Check a change in the browser during development and run the production build before submitting when practical.

## Coding Style & Naming Conventions

Use the existing JavaScript and JSX style: two-space indentation, ES module imports/exports, and functional React components. Name components and page files in PascalCase (for example, `Navbar.jsx`, `Home.jsx`); use lowercase names for utility/config modules (for example, `api.js`). Keep shared UI in `src/components/`, route-level screens in `src/pages/`, and API calls in `src/api.js`. Follow existing CSS conventions in `src/index.css`; avoid adding formatting or lint dependencies without a project need.

## Testing Guidelines

The browser checks in `checks/browser.js` use Playwright Core and Node's test runner. Extend coverage for changed workflows and manually exercise any remaining routes in the development server. Confirm `npm run build` succeeds for changes that affect application code.

## Commit & Pull Request Guidelines

The visible Git history uses short, informal commit subjects and does not establish a strict convention. Use a concise imperative subject describing the change (for example, `Add subject search`). Pull requests should summarize user-visible changes, mention relevant routes or API behavior, link an issue when applicable, and include screenshots for visual changes. Note any setup or configuration needed to review the change.

## Security & Configuration Tips

Keep environment-specific endpoints and secrets out of committed source. The API helper attaches a bearer token from browser `localStorage`; avoid logging tokens or exposing credentials in UI or commits. The current Vite proxy expects the backend on port 5000.
