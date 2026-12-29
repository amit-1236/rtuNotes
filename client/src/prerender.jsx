import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { HeadTags } from "./components/PageHead";
import { API, SITE_URL, YEARS } from "./config";
import { publicPages, subjectPage, utilityPages } from "./seo";
import { getSubject, getSubjects } from "./api";

// Rendering is optional for API data. Local builds work without a running API.
async function loadCatalog() {
  const catalog = [];
  const snapshots = new Map();
  if (!URL.canParse(API)) return { catalog, snapshots };
  const options = { redirect: "error", signal: AbortSignal.timeout(90000) };
  try {
    const subjects = await getSubjects(undefined, "", options);
    for (const { slug, name, year } of subjects) {
      if (YEARS.includes(year) && typeof name === "string" && typeof slug === "string" && /^[a-z0-9-]{1,200}$/.test(slug)) {
        catalog.push({ slug, name, year });
      }
    }
    for (let i = 0; i < catalog.length; i += 3) {
      if (options.signal.aborted) throw options.signal.reason;
      const results = await Promise.allSettled(catalog.slice(i, i + 3).map(async subject => {
        const { resources } = await getSubject(subject.slug, options);
        if (resources.length) {
          // Never freeze document links in the site. The browser fetches them live.
          snapshots.set(subject.slug, { subject, resources: resources.map(({ title, type }) => ({ title, type })) });
        }
      }));
      if (results.some(result => result.status === "rejected")) {
        console.warn("Skipped unavailable subject details. Rebuild to refresh the sitemap.");
      }
    }
  } catch {
    console.warn("The public catalog was unavailable or incomplete. Rebuild to refresh subject listings.");
  }
  return { catalog, snapshots };
}

export async function prerender(dir) {
  const template = await readFile(join(dir, "index.html"), "utf8");
  if (!template.includes("<title data-seo") || !template.includes('<div id="root"></div>')) {
    throw new Error("Missing prerender placeholders in index.html");
  }
  const { catalog, snapshots } = await loadCatalog();
  const urls = [];
  // Unknown routes and new subjects must not initially claim the home page canonical.
  await writeFile(join(dir, "app.html"), template);

  async function render(page, snapshot) {
    const year = page.path.match(/^\/year\/(\d)$/)?.[1];
    const initial = year ? { catalog: catalog.filter(item => String(item.year) === year) } : { snapshot };
    // Keep the same public titles visible while the live API wakes up.
    const state = year || snapshot
      ? `<script id="initial-catalog" type="application/json">${JSON.stringify(initial).replace(/</g, "\\u003c")}</script>`
      : "";
    const head = renderToStaticMarkup(<HeadTags page={page} />);
    const body = page.noindex ? "" : renderToStaticMarkup(
      <StaticRouter location={page.path}>
        <App {...initial} />
      </StaticRouter>
    );
    const html = template
      .replace(/<title data-seo[^>]*>.*?<\/title>/, () => head)
      .replace('<div id="root"></div>', () => `<div id="root">${body}</div>${state}`);
    const folder = join(dir, page.path);
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, "index.html"), html);
    if (!page.noindex) urls.push(SITE_URL + page.path);
  }

  for (const page of [...publicPages, ...utilityPages]) await render(page);
  for (const subject of catalog) {
    const snapshot = snapshots.get(subject.slug);
    if (snapshot) await render(subjectPage(snapshot), snapshot);
  }
  const entries = urls.map(url => `  <url><loc>${url}</loc></url>`).join("\n");
  await writeFile(join(dir, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`);
  await writeFile(join(dir, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  console.log(`Generated ${urls.length} sitemap entries. Subjects with resources: ${snapshots.size}.`);
}
