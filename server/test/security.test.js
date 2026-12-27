import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import jwt from "jsonwebtoken";
import { createApp } from "../src/index.js";
import { validateConfig } from "../src/config/env.js";
import Resource from "../src/models/Resource.js";
import Subject from "../src/models/Subject.js";
import Support from "../src/models/Support.js";

const random = () => randomBytes(32).toString("hex");
const env = {
  ADMIN_EMAIL: "admin@example.invalid",
  ADMIN_PASSWORD: random(),
  JWT_SECRET: random(),
  MONGO_URI: "mongodb://localhost/unused",
  CLIENT_URL: "https://client.example.invalid",
  NODE_ENV: "production",
};
Object.assign(process.env, env);

async function setup(t) {
  const server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  return (path, { method = "GET", body, token, headers } = {}) =>
    fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: typeof body === "string" ? body : JSON.stringify(body),
    });
}

const login = request => request("/auth/login", {
  method: "POST", body: { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD },
});

test("configuration fails closed before connecting", () => {
  for (const key of Object.keys(env).filter(key => key !== "NODE_ENV")) {
    assert.throws(() => validateConfig({ ...env, [key]: " " }), new RegExp(key));
  }
  for (const override of [{ CLIENT_URL: "*" }, { CLIENT_URL: env.CLIENT_URL + "/path" },
    { TRUST_PROXY_HOPS: "true" }, { ADMIN_PASSWORD: "short" }, { JWT_SECRET: "short" }]) {
    assert.throws(() => validateConfig({ ...env, ...override }));
  }
});

test("origin checks, health, invalid inputs and sanitized server failures", async t => {
  const request = await setup(t);
  const headers = { Origin: env.CLIENT_URL };
  const preflight = await request("/resources", { method: "OPTIONS", headers });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("access-control-allow-origin"), env.CLIENT_URL);
  const denied = await request("/health", { headers: { Origin: "https://other.invalid" } });
  assert.equal(denied.status, 403);
  assert.equal(denied.headers.get("access-control-allow-origin"), null);
  assert.deepEqual(await (await request("/health")).json(), { ok: true });
  assert.equal((await request("/ready")).status, 503);
  assert.equal((await request("/unknown")).status, 404);
  assert.equal((await request("/subjects?year=5")).status, 400);
  assert.equal((await request("/subjects?q=a&q=b")).status, 400);
  assert.equal((await request("/auth/login", { method: "POST", body: "{" })).status, 400);
  assert.equal((await request("/auth/login", { method: "POST", body: { x: "x".repeat(33000) } })).status, 413);
  t.mock.method(Subject, "findOne", async () => { throw new Error("private database details"); });
  const failed = await request("/subjects/example");
  assert.equal(failed.status, 500);
  assert.deepEqual(await failed.json(), { message: "Internal server error" });
});

test("login, session and all writes enforce signed expiring admin tokens", async t => {
  const request = await setup(t);
  const result = await login(request);
  assert.equal(result.status, 200);
  const { token } = await result.json();
  assert.equal((await request("/auth/session", { token })).status, 200);
  const admin = { role: "admin" };
  for (const [credential, status] of [
    [undefined, 401], ["invalid", 401],
    [jwt.sign(admin, random(), { expiresIn: 60 }), 401],
    [jwt.sign(admin, env.JWT_SECRET), 401],
    [jwt.sign(admin, env.JWT_SECRET, { expiresIn: -1 }), 401],
    [jwt.sign({ role: "student" }, env.JWT_SECRET, { expiresIn: 60 }), 403],
  ]) {
    for (const [method, path] of [["GET", "/auth/session"], ["GET", "/support"], ["POST", "/resources"],
      ["PUT", "/resources/id"], ["DELETE", "/resources/id"]]) {
      assert.equal((await request(path, { method, token: credential })).status, status);
    }
  }
});

test("successful logins do not consume the failed login allowance", async t => {
  const request = await setup(t);
  await login(request);
  for (let i = 0; i < 10; i++) {
    assert.equal((await request("/auth/login", { method: "POST", body: {} })).status, 401);
  }
  const limited = await login(request);
  assert.equal(limited.status, 429);
  assert.ok(limited.headers.get("retry-after"));
});

test("resource writes validate the merged document and preserve legacy unit behavior", async t => {
  const request = await setup(t);
  const { token } = await (await login(request)).json();
  const subject = new Subject({ name: "Example", year: 3, slug: "3-example" });
  const data = { subject: subject.id, title: "Unit 2 Notes", url: "https://example.invalid/a.pdf" };
  const missing = new Resource().id;
  let stored;
  // Keep real Mongoose validation and save hooks, replacing database I/O only.
  t.mock.method(Subject, "exists", async filter => String(filter._id) === subject.id);
  t.mock.method(Subject, "findOne", async () => subject);
  t.mock.method(Resource.collection, "insertOne", async doc => {
    stored = doc;
    return { insertedId: doc._id };
  });
  t.mock.method(Resource.collection, "updateOne", async (_, update) => {
    Object.assign(stored, update.$set);
    return { matchedCount: 1 };
  });
  t.mock.method(Resource, "findById", async id =>
    String(stored._id) === id ? Resource.hydrate(stored) : null);
  t.mock.method(Resource, "find", () => ({ sort: async () => [stored, { url: "data:,unsafe" }] }));
  const post = body => request("/resources", { method: "POST", token, body });
  const created = await post(data);
  assert.equal(created.status, 201);
  const { _id } = await created.json();
  const put = (body, id = _id) => request("/resources/" + id, { method: "PUT", token, body });
  const del = id => request("/resources/" + id, { method: "DELETE", token });
  const { resources } = await (await request("/subjects/3-example")).json();
  assert.equal(resources.length, 1);
  assert.equal(resources[0].unit, undefined);
  assert.equal((await post({ ...data, version: 0 })).status, 400);
  assert.equal((await put({ title: "Stale", version: 1 })).status, 409);
  assert.equal((await put({ version: 0 })).status, 400);
  assert.equal((await put({ title: "Bad", version: "0" })).status, 400);
  for (const bad of [{ subject: missing }, { subject: "bad" }, { unit: 6 }, { unit: "2" },
    { url: "javascript:void(0)" }, { url: "https://name@example.invalid" }, { type: "other" },
    { title: " " }, { title: {} }, { unknown: true }, { type: "pyq", unit: 2 }]) {
    assert.equal((await post({ ...data, ...bad })).status, 400);
    assert.equal((await put(bad)).status, 400);
  }
  assert.equal((await put({ unit: 2 })).status, 200);
  assert.equal((await put({ type: "pyq" })).status, 400);
  assert.equal((await put({ type: "pyq", unit: null })).status, 200);
  assert.equal((await put(data, "bad")).status, 400);
  assert.equal((await put(data, missing)).status, 404);
  t.mock.method(Resource, "findByIdAndDelete", async id => id === _id ? stored : null);
  assert.equal((await del("bad")).status, 400);
  assert.equal((await del(missing)).status, 404);
  assert.equal((await del(_id)).status, 200);
  assert.equal((await post({ ...data, unit: null })).status, 201);
});

test("support fields are type-specific and validated before storage", async t => {
  const request = await setup(t);
  const { token } = await (await login(request)).json();
  const post = body => request("/support", { method: "POST", body });
  const insert = t.mock.method(Support.collection, "insertOne", async doc => ({ insertedId: doc._id }));
  const contact = { type: "contact", name: "Test", email: "test@example.invalid",
    subject: "Question", message: "Hello" };
  for (const change of [{ name: "  " }, { email: "bad" }, { message: "a".repeat(3001) },
    { subject: {} }, { semester: 1 }, { type: "request" }, { type: "invalid" }, { _id: "forced" }]) {
    assert.equal((await post({ ...contact, ...change })).status, 400);
  }
  assert.equal(insert.mock.callCount(), 0);
  const accepted = await post(contact);
  assert.equal(accepted.status, 201);
  assert.deepEqual(await accepted.json(), { ok: true });
  assert.equal(insert.mock.callCount(), 1);
  for (const query of ["type=other", "type=report&type=request", "before=bad"]) {
    assert.equal((await request("/support?" + query, { token })).status, 400);
  }
});

test("support rejects unsafe report fields, invalid materials and excessive submissions", async t => {
  const request = await setup(t);
  const post = body => request("/support", { method: "POST", body });
  const report = { type: "report", issueType: "Other", message: "Example" };
  const material = { type: "request", university: "Test", branch: "CS", semester: 3,
    resourceType: "Notes", name: "Test", email: "test@example.invalid", subject: "OS", message: "Example" };
  for (const change of [{ issueType: "invalid" }, { resourceId: "bad" }, { email: null },
    { resourceUrl: "javascript:void(0)" }, { resourceUrl: "https://name@example.invalid" }]) {
    assert.equal((await post({ ...report, ...change })).status, 400);
  }
  for (const change of [{ semester: 9 }, { semester: "3" }, { semester: 1.5 }, { resourceType: "Other" }]) {
    assert.equal((await post({ ...material, ...change })).status, 400);
  }
  const unsupported = await request("/support", {
    method: "POST", headers: { "Content-Type": "text/plain" }, body: "invalid",
  });
  assert.equal(unsupported.status, 415);
  const limited = await post(report);
  assert.equal(limited.status, 429);
  assert.ok(limited.headers.get("retry-after"));
});
