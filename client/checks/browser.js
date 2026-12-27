import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { chromium } from "playwright-core";
import { build, preview } from "vite";
import { checkDeployment } from "./deployment.js";
import { startFixture } from "../../server/checks/fixture.js";
import Resource from "../../server/src/models/Resource.js";

test("production client with a separate API origin and disposable MongoDB", async t => {
  const outDir = await mkdtemp(join(tmpdir(), "portal-ui-"));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  const config = { build: { outDir, emptyOutDir: false }, envDir: outDir, logLevel: "error" };
  const site = await preview({ ...config, preview: { host: "127.0.0.1", port: 0, proxy: {} } });
  t.after(() => site.close());
  const origin = `http://127.0.0.1:${site.httpServer.address().port}`;
  const { api, subjects: [subject], credentials } = await startFixture(t, origin);
  process.env.VITE_API_URL = api;
  await build(config);
  const browser = await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  t.after(() => browser.close());
  await assert.rejects(checkDeployment(browser, "https://wrong.example.invalid", api), /CLIENT_URL/);
  await checkDeployment(browser, origin, api);
  const page = await browser.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));
  await page.route("**/*", route => {
    const url = route.request().url();
    return url.startsWith(origin + "/") || url.startsWith(api + "/") ? route.continue() : route.abort();
  });
  const goto = path => page.goto(origin + path);
  const button = name => page.getByRole("button", { name, exact: true });
  const field = name => page.locator(`[name="${name}"]`);
  const visible = text => page.getByText(text, { exact: true }).waitFor();
  async function layout(name, width) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name);
    if (process.env.SCREENSHOT_DIR) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: join(process.env.SCREENSHOT_DIR, name + ".png") });
    }
  }
  const legacy = await Resource.create({
    subject: subject._id, title: "Unit 2 Networks", url: "https://example.invalid/networks",
  });

  for (const [path, message] of [
    ["/contact", "Hello <b>admin</b>"],
    ["/request-notes", "Please share the paper"],
    [`/report-issue?resourceId=${legacy.id}&resourceUrl=${encodeURIComponent(legacy.url)}`, "Missing file"],
  ]) {
    await goto(path);
    if (path === "/contact" || path === "/request-notes") {
      await field("name").fill("Test Student");
      await field("email").fill("student@example.invalid");
      await field("subject").fill("Networks");
      if (path === "/request-notes") {
        await field("university").fill("Test University");
        await field("branch").fill("CS");
        await field("semester").selectOption("4");
        await field("resourceType").selectOption("PYQ");
      }
    } else {
      await field("issueType").selectOption("Broken link");
      assert.equal(await field("resourceUrl").inputValue(), legacy.url);
    }
    await field("message").fill(message);
    await layout(path.split("?")[0].slice(1), 360);
    if (path === "/contact") {
      await page.route(api + "/support", route => route.abort(), { times: 1 });
      await button("Send message").click();
      await page.getByRole("alert").waitFor();
      assert.equal(await field("message").inputValue(), message);
    }
    await page.locator("form button[type=submit]").click();
    await button("Send another").waitFor();
  }

  await goto("/admin");
  await field("email").fill(credentials.email);
  await field("password").fill(credentials.password);
  await button("Login").click();
  await button("Support inbox").click();
  await visible("Hello <b>admin</b>");
  await visible("PYQ · Test University · CS · Semester 4");
  await visible("Missing file");
  await layout("inbox", 1280);
  await button("Switch to light mode").click();
  await layout("inbox-mobile", 320);
  await page.getByLabel("Filter submissions").selectOption("report");
  await page.getByText("Please share the paper").waitFor({ state: "detached" });
  await visible("Missing file");
  assert.equal(await page.locator(".support-item").count(), 1);
  await button("Resources").click();

  const year = page.getByLabel("Academic year");
  const selection = page.getByRole("combobox", { name: "Subject" });
  const title = page.getByLabel("File title");
  const unit = page.getByRole("combobox", { name: "Unit" });
  const url = page.getByLabel("Resource URL");
  await selection.selectOption({ label: subject.name });
  await button("Edit").click();
  assert.equal(await unit.inputValue(), "auto");
  await layout("edit-mobile", 320);
  await button("Switch to dark mode").click();
  await layout("edit", 1280);
  await title.fill("Discard me");
  await button("Cancel").click();
  await button("Edit").click();
  assert.equal(await title.inputValue(), legacy.title);
  await title.fill("Unit 2 Revised");
  await button("Save changes").click();
  await visible("Changes saved.");
  await button("Edit").click();
  assert.equal((await Resource.findById(legacy.id)).unit, undefined);
  // Another editor saves first. The stale draft must survive rejection.
  const concurrent = await Resource.findById(legacy.id);
  concurrent.title = "Newer notes";
  await concurrent.save();
  await title.fill("My draft");
  await button("Save changes").click();
  await visible("Resource changed. Cancel and reopen the latest version.");
  assert.equal(await title.inputValue(), "My draft");
  await button("Cancel").click();
  await button("Edit").click();
  assert.equal(await title.inputValue(), "Newer notes");
  await title.fill("Updated book");
  await page.getByLabel("Material type").selectOption("book");
  await unit.selectOption("4");
  await url.fill("https://example.invalid/book");
  await button("Save changes").click();
  await visible("Changes saved.");
  await visible("book · Unit 4");
  assert.equal(await Resource.countDocuments(), 1);
  await button("Edit").click();
  await year.selectOption("2");
  assert.equal(await selection.inputValue(), "");
  assert.equal(await title.inputValue(), "");
  await selection.selectOption({ label: "Test Databases" });
  await title.fill("New notes");
  await url.fill("https://example.invalid/notes");
  await button("Add resource").click();
  await visible("notes · All Units");
  await button("Delete").click();
  await visible("Deleted");
  await button("Support inbox").click();
  await visible("Missing file");
  await page.evaluate(() => localStorage.removeItem("token"));
  await button("Refresh").click();
  await visible("Your session ended. Please sign in again.");
  assert.equal(await page.locator(".support-item").count(), 0);
  await field("email").fill(credentials.email);
  await field("password").fill(credentials.password);
  await button("Login").click();
  await button("Logout").click();
  await visible("Admin Login");
  await goto("/year/3");
  // A nested route must load a real icon, even with the SPA fallback enabled.
  await page.locator('link[rel~="icon"]').evaluate(async link => {
    const icon = new Image();
    icon.src = link.href;
    await icon.decode();
  });
  await page.getByPlaceholder("Search subjects...").fill("net");
  await page.getByRole("link", { name: /Test Networks/ }).click();
  await visible("Updated book");
  await visible("Unit 4");
  assert.equal(await page.locator(".document-card").count(), 1);
  assert.equal(await page.locator(".document-open").getAttribute("href"), "https://example.invalid/book");
  assert.deepEqual(errors, []);
});
