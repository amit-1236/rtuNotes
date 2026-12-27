import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import mongoose from "mongoose";
import { createApp } from "../src/index.js";
import Subject from "../src/models/Subject.js";

// Both HTTP and browser checks own their data. Never load .env or use a supplied URI.
export async function startFixture(t, origin = "https://client.example.invalid") {
  const mongo = await MongoMemoryServer.create();
  let server;
  t.after(async () => {
    server?.close();
    await mongoose.disconnect();
    await mongo.stop();
  });
  const credentials = { email: "admin@example.invalid", password: randomBytes(24).toString("hex") };
  Object.assign(process.env, {
    MONGO_URI: mongo.getUri("portal_checks"),
    CLIENT_URL: origin,
    ADMIN_EMAIL: credentials.email,
    ADMIN_PASSWORD: credentials.password,
    JWT_SECRET: randomBytes(32).toString("hex"),
    NODE_ENV: "production",
    TRUST_PROXY_HOPS: "0",
  });
  await mongoose.connect(process.env.MONGO_URI);
  const subjects = await Subject.create([
    { name: "Test Networks", year: 3, slug: "3-test-networks" },
    { name: "Test Databases", year: 2, slug: "2-test-databases" },
  ]);
  server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  return { api: `http://127.0.0.1:${server.address().port}/api`, subjects, credentials };
}
