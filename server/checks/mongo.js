import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import Resource from "../src/models/Resource.js";
import Support from "../src/models/Support.js";
import { startFixture } from "./fixture.js";

test("HTTP workflows with disposable MongoDB", async t => {
  const { api, subjects: [subject], credentials } = await startFixture(t);
  const request = (path, method = "GET", body, token) => fetch(api + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const { token } = await (await request("/auth/login", "POST", credentials)).json();
  assert.ok(token);
  const admin = (path, method, body) => request(path, method, body, token);
  const list = async () => (await (await request("/subjects/" + subject.slug)).json()).resources;

  await t.test("readiness, catalog and protected writes", async () => {
    for (const path of ["/health", "/ready"]) assert.equal((await request(path)).status, 200);
    const results = await (await request("/subjects?year=3&q=net")).json();
    assert.deepEqual(results.map(item => item.slug), [subject.slug]);
    for (const [path, method] of [["/resources", "POST"], ["/resources/" + subject.id, "PUT"],
      ["/resources/" + subject.id, "DELETE"], ["/support", "GET"]]) {
      assert.equal((await request(path, method)).status, 401);
    }
  });

  const data = { subject: subject.id, title: "Unit 3 Notes", url: "https://example.invalid/notes" };
  await t.test("create, legacy units, concurrent edits, stale drafts and delete", async () => {
    const created = await admin("/resources", "POST", data);
    assert.equal(created.status, 201);
    const { _id, __v } = await created.json();
    const path = "/resources/" + _id;
    assert.equal((await list())[0].unit, undefined);
    const put = body => admin(path, "PUT", body);
    const race = await Promise.all([1, 2].map(unit => put({ version: __v, unit })));
    assert.deepEqual(race.map(r => r.status).sort(), [200, 409]);
    const winner = await race.find(r => r.ok).json();
    assert.equal((await put({ version: __v, title: "Stale" })).status, 409);
    assert.equal((await put({ type: "pyq" })).status, 400);
    assert.deepEqual(await list(), [winner]);
    assert.equal((await put({ version: winner.__v, unit: null })).status, 200);
    assert.equal((await list())[0].unit, null);
    assert.equal((await admin(path, "DELETE")).status, 200);
    assert.equal((await admin(path, "DELETE")).status, 404);
    assert.deepEqual(await list(), []);
  });

  await t.test("old invalid links stay hidden and rejected writes return a generic error", async () => {
    await Resource.collection.insertOne({ ...data, subject: subject._id, url: "data:,old" });
    assert.deepEqual(await list(), []);
    // A real database-side validation failure after the application's validation passes.
    await mongoose.connection.db.command({ collMod: "resources", validator: { title: { $ne: data.title } } });
    const failed = await admin("/resources", "POST", data);
    assert.equal(failed.status, 500);
    assert.deepEqual(await failed.json(), { message: "Internal server error" });
    assert.equal(await Resource.countDocuments(), 1);
  });

  await t.test("all support forms persist privately, with filtering and pagination", async () => {
    const contact = { type: "contact", email: "student@example.invalid", name: " Test ",
      subject: "Question", message: "Please help" };
    const submissions = [contact, { ...contact, type: "request", university: "Test", branch: "CS",
      semester: 4, resourceType: "PYQ" }, { type: "report", issueType: "Broken link",
      resourceUrl: data.url, message: "Missing file" }];
    for (const body of submissions) {
      const response = await request("/support", "POST", body);
      assert.equal(response.status, 201);
      assert.deepEqual(await response.json(), { ok: true });
    }
    const inbox = async query => (await admin("/support" + query)).json();
    const { items } = await inbox("");
    assert.deepEqual(items.map(x => x.type), ["report", "request", "contact"]);
    assert.equal(items[2].name, "Test");
    assert.deepEqual((await inbox("?type=request")).items, [items[1]]);
    await Support.insertMany(Array.from({ length: 20 }, () => ({ ...contact })));
    const first = await inbox("?type=contact");
    assert.equal(first.items.length, 20);
    assert.equal(first.next, first.items.at(-1)._id);
    assert.deepEqual(await inbox("?type=contact&before=" + first.next), { items: [items[2]], next: null });
  });

  await mongoose.disconnect();
  assert.equal((await request("/ready")).status, 503);
  assert.equal((await request("/health")).status, 200);
});
