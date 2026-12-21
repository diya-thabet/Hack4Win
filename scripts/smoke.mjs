// Starts the built app and checks the pages, the API and the security headers.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const base = "http://localhost:3100";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3100"], {
  env: { ...process.env, DEMO_MODE: "true" },
  stdio: "ignore",
});

const post = (body) => fetch(`${base}/api/generate`, { method: "POST", body });

try {
  for (let i = 0; i < 60; i++) {
    if (await fetch(base).then((r) => r.ok, () => false)) break;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /Laughing Epicurus/);
  assert.equal(home.headers.get("x-frame-options"), "DENY");
  assert.equal(home.headers.get("x-content-type-options"), "nosniff");
  for (const page of ["/medecin", "/patient", "/formation", "/logo.svg"])
    assert.equal((await fetch(base + page)).status, 200, page);
  assert.equal((await fetch(`${base}/nope`)).status, 404);
  assert.deepEqual(await (await fetch(`${base}/api/health`)).json(), { status: "ok" });
  assert.equal((await post("{}")).status, 400);
  assert.equal((await post(JSON.stringify({ prompt: "x".repeat(4001) }))).status, 400);
  const answer = await post(JSON.stringify({ prompt: "température" }));
  assert.equal(answer.headers.get("x-answer-source"), "saved");
  // 20 questions a minute per visitor, then the server says stop.
  const statuses = [];
  for (let i = 0; i < 25; i++) statuses.push((await post("{}")).status);
  assert.equal(statuses.at(-1), 429);
  console.log("Smoke test passed.");
} finally {
  server.kill();
}
