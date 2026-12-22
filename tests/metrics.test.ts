import assert from "node:assert/strict";
import { test } from "node:test";
import { createSandboxUser } from "../src/server/accounts";
import { openLocal } from "../src/server/db";
import { fillDemo } from "../src/server/demo-data";
import { readMetrics, timed } from "../src/server/metrics";
import { listFiles } from "../src/server/patients";

test("the measurements count patients and never say who they are", async () => {
  const db = await openLocal();
  const doctor = await createSandboxUser(db, "Dr Secret", "doctor");
  await fillDemo(db, doctor, "fr");
  const text = await readMetrics(async () => db);
  const count = [...text.matchAll(/^medtwin_patients\{level="\w+"\} (\d+)$/gm)].reduce((sum, [, n]) => sum + Number(n), 0);
  const files = await listFiles(db, doctor);
  assert.equal(count, files.length);
  for (const { id, name, city, context } of files) for (const secret of [id, name, city, context]) assert.ok(!text.includes(secret), secret);
  assert.ok(!text.includes(doctor.id) && !text.includes("Dr Secret"));
});

test("an answer and a crash are both timed, and measures survive without a database", async () => {
  const request = new Request("http://localhost/");
  await timed("trial", async () => new Response("", { status: 404 }))(request);
  await assert.rejects(timed("trial", async () => { throw new Error("broken"); })(request));
  const log = console.error;
  console.error = () => {};
  const text = await readMetrics(() => Promise.reject(new Error("no database")));
  console.error = log;
  for (const status of [404, 500]) assert.match(text, new RegExp(`medtwin_api_request_seconds_count\\{route="trial",method="GET",status="${status}"\\} 1`));
});
