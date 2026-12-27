import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

function publicUrl(value, path) {
  const url = URL.canParse(value) && new URL(value);
  if (!url || url.protocol !== "https:" || url.username || url.password ||
      url.search || url.hash || url.pathname !== path) {
    throw new Error("Supply the HTTPS website origin and the HTTPS API URL ending in /api.");
  }
  return url.origin + (path === "/" ? "" : path);
}

export async function checkDeployment(browser, site, api) {
  for (const path of ["/health", "/ready"]) {
    const response = await fetch(api + path, {
      redirect: "error", signal: AbortSignal.timeout(90000),
    });
    if (response.status !== 200 || (await response.json().catch(() => null))?.ok !== true) {
      throw new Error(`Check /api${path} on the API service and its database connection.`);
    }
  }
  const preflight = await fetch(api + "/support", {
    method: "OPTIONS", redirect: "error", signal: AbortSignal.timeout(15000),
    headers: {
      Origin: site,
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type",
    },
  });
  if (preflight.status !== 204 || preflight.headers.get("access-control-allow-origin") !== site ||
      !preflight.headers.get("access-control-allow-methods")?.split(/,\s*/).includes("POST") ||
      !preflight.headers.get("access-control-allow-headers")?.toLowerCase().split(/,\s*/).includes("content-type")) {
    throw new Error("Support form preflight failed. Check CLIENT_URL on the API service.");
  }
  const inbox = await fetch(api + "/support", {
    redirect: "error", signal: AbortSignal.timeout(15000),
  });
  await inbox.body?.cancel();
  if (inbox.status !== 401) throw new Error("Expected HTTP 401 for anonymous inbox access.");

  const page = await browser.newPage({ serviceWorkers: "block" });
  try {
    page.setDefaultTimeout(15000);
    // Stay on the supplied services and skip embedded documents and external assets.
    await page.route("**/*", route => {
      const request = route.request();
      const url = new URL(request.url());
      if (request.method() !== "GET") return route.abort();
      if (request.resourceType() === "fetch") {
        const path = url.origin + url.pathname;
        const catalog = path === api + "/subjects" && url.searchParams.get("year") === "3";
        return catalog || path.startsWith(api + "/subjects/") ? route.continue() : route.abort();
      }
      return url.origin === site && request.frame() === page.mainFrame() ? route.continue() : route.abort();
    });
    const load = async path => {
      const response = await page.goto(site + path);
      if (response?.status() !== 200 || page.url() !== site + path) {
        throw new Error("Check the static site's rewrite to /index.html for nested pages.");
      }
    };
    await load("/year/3");
    const card = page.locator('main a[href^="/subject/"]').first();
    const path = await card.getAttribute("href").catch(() => null);
    if (!path) {
      throw new Error("No year 3 subject loaded. Check the catalog, CLIENT_URL and VITE_API_URL.");
    }
    await load(path);
    await page.locator(".subject-heading h1").waitFor().catch(() => {
      throw new Error("Subject did not load directly. Check the site rewrite and API detail route.");
    });
  } finally {
    await page.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let browser;
  try {
    const site = publicUrl(process.argv[2], "/");
    const api = publicUrl(process.argv[3], "/api");
    browser = await chromium.launch(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
    await checkDeployment(browser, site, api);
    console.log("Passed health, readiness, support preflight, anonymous inbox denial, year 3 and direct subject loading.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await browser?.close();
  }
}
