// The door to the database: which one is opened, and what happens when it is down.
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { getDb } from "../src/server/db";

const env = process.env as Record<string, string | undefined>;
const store = globalThis as { epicurusDb?: unknown };
const before = { ...env };
const use = (values: Record<string, string>) => {
  for (const key of ["LOCAL_DB", "DATABASE_URL", "NODE_ENV"]) delete env[key];
  Object.assign(env, values);
  store.epicurusDb = undefined;
};
afterEach(() => {
  use({});
  Object.assign(env, before);
});

const DOWN = "postgresql://nobody:x@127.0.0.1:1/none"; // nothing listens there

test("online, a missing or stopped database is an error, never an empty one", async () => {
  use({ NODE_ENV: "production" });
  await assert.rejects(getDb(), /No database/);
  use({ NODE_ENV: "production", DATABASE_URL: DOWN });
  await assert.rejects(getDb());
});

test("after a failure, the next request tries again", async () => {
  use({ NODE_ENV: "production", DATABASE_URL: DOWN });
  await assert.rejects(getDb());
  env.LOCAL_DB = "memory"; // the database is back
  const db = await getDb();
  assert.deepEqual(await db.query("select 1 as one"), [{ one: 1 }]);
  assert.equal(await getDb(), db, "one connection for everybody");
});
