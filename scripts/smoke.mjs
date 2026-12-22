// Starts the built app and uses it like people do: open pages, create accounts,
// log in, and try to reach what belongs to someone else.
// With SMOKE_URL it checks an app that already runs (Docker, Kubernetes).
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const base = process.env.SMOKE_URL ?? "http://localhost:3100";
const env = { ...process.env, DEMO_MODE: "true" };
if (!env.DATABASE_URL) env.LOCAL_DB = "memory"; // never the database of .env.local
const server = process.env.SMOKE_URL
  ? null
  : spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3100"], { env, stdio: ["ignore", "ignore", "inherit"] });

const unescape = (text) => text.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");

/** One person's browser: keeps its cookie and sends forms without JavaScript. */
class Person {
  cookie = "";

  async open(path, init = {}) {
    const response = await fetch(base + path, { redirect: "manual", ...init, headers: { ...init.headers, cookie: this.cookie } });
    for (const line of response.headers.getSetCookie()) {
      const [pair] = line.split(";");
      if (pair.startsWith("epicurus=")) this.cookie = pair === "epicurus=" ? "" : pair;
    }
    return response;
  }

  /** Fills the form that contains `marker` and sends it. */
  async submit(path, marker, values = {}) {
    const html = await (await this.open(path)).text();
    const form = html.match(/<form[\s\S]*?<\/form>/g)?.find((part) => part.includes(marker));
    assert.ok(form, `no form with ${marker} on ${path}`);
    const body = new FormData();
    for (const [input] of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
      const read = (name) => unescape(input.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? "");
      body.append(read("name"), read("value"));
    }
    for (const [name, value] of Object.entries(values)) body.set(name, value);
    return this.open(path, { method: "POST", body, headers: { origin: base } });
  }

  live = async (query = "") => (await this.open(`/api/live${query}`)).json();
  post = (path, body) => this.open(path, { method: "POST", body: JSON.stringify(body) });
  ask = (body) => this.post("/api/chat", body);
}

const visitor = new Person();
const status = async (person, path) => (await person.open(path)).status;

async function publicPages() {
  const home = await visitor.open("/fr");
  assert.equal(home.headers.get("x-frame-options"), "DENY");
  assert.match(home.headers.get("content-security-policy"), /frame-ancestors 'none'/);
  for (const [lang, dir] of [["fr", "ltr"], ["en", "ltr"], ["ar", "rtl"]])
    for (const page of ["", "/login", "/signup", "/training", "/glossary", "/evaluation", "/guide", "/guide/start", "/guide/help"]) {
      const response = await visitor.open(`/${lang}${page}`);
      assert.equal(response.status, 200, `/${lang}${page}`);
      assert.match(await response.text(), new RegExp(`<html lang="${lang}" dir="${dir}"`));
    }
  assert.equal(await status(visitor, "/logo.svg"), 200);
  assert.equal(await status(visitor, "/fr/nope"), 404);
  assert.match(await (await visitor.open("/fr/guide/nope")).text(), /NEXT_HTTP_ERROR_FALLBACK;404/); // streamed: the number is already sent
  assert.equal(await status(visitor, "/guide/ar/file-body.webp"), 200);
  const arabic = await visitor.open("/glossary", { headers: { "accept-language": "ar-TN,fr;q=0.8" } });
  assert.match(arabic.headers.get("location"), /\/ar\/glossary$/);
  assert.equal(await status(visitor, "/api/ready"), 200);
}

async function closedToVisitors() {
  for (const page of ["/fr/doctor", "/fr/doctor/patients", "/fr/patient"]) {
    const response = await visitor.open(page);
    const body = await response.text();
    assert.ok(response.status === 307 || body.includes("/fr/login"), `${page} must lead to login`);
    assert.ok(!body.includes("firstAlert"), "no patient data before login");
  }
  assert.equal(await status(visitor, "/api/live"), 401);
  assert.equal((await visitor.ask({ messages: [{ role: "user", content: "x" }] })).status, 401);
}

async function accounts() {
  const email = `smoke-${Date.now()}@example.com`;
  const doctor = new Person();
  const refused = await doctor.submit("/fr/signup", 'name="password"', { role: "doctor", name: "S", email, password: "short" });
  assert.equal(refused.status, 200);
  assert.equal(doctor.cookie, "");
  const created = await doctor.submit("/fr/signup", 'name="password"', { role: "doctor", name: "Smoke", email, password: "smoke test password" });
  assert.equal(created.headers.get("location"), "/fr/doctor");
  assert.deepEqual((await doctor.live()).files, [], "a new doctor sees nobody");

  const again = new Person();
  await again.submit("/en/login", 'name="password"', { email, password: "not the password" });
  assert.equal(again.cookie, "");
  const logged = await again.submit("/en/login", 'name="password"', { email, password: "smoke test password" });
  assert.equal(logged.headers.get("location"), "/en/doctor");
  return doctor;
}

async function demoAndPrivacy(stranger) {
  const demo = new Person();
  await demo.submit("/ar", 'name="lang"');
  const { files } = await demo.live();
  assert.equal(files.length, 9);
  assert.equal((await demo.live(`?messages=${files[0].id}`)).messages.length, 9, "the demo has a past");
  assert.equal(await status(stranger, `/api/live?messages=${files[0].id}`), 404, "another doctor's patient");
  return demo;
}

async function reports(demo, stranger) {
  const [{ id: patient }] = (await demo.live()).files;
  const list = `/api/reports?patient=${patient}`;
  assert.equal((await visitor.post("/api/reports", { patient })).status, 401);
  assert.equal((await stranger.post("/api/reports", { patient })).status, 404);
  assert.equal((await stranger.post("/api/draft", { patient })).status, 404);
  assert.equal((await stranger.ask({ patient, messages: [{ role: "user", content: "x" }] })).status, 404);
  for (const path of ["/api/context", "/api/empathy"]) assert.equal((await stranger.post(path, { patient })).status, 404, path);
  assert.equal(await status(stranger, `/api/context?patient=${patient}`), 404);
  const known = await (await demo.open(`/api/context?patient=${patient}&lang=en`)).json();
  assert.ok(known.factors.length >= 10);
  const { score } = await (await demo.post("/api/empathy", { patient, lang: "en" })).json();
  if (!process.env.SMOKE_URL) assert.equal(score.mean, null, "without the AI, no score is invented");
  const report = await (await demo.post("/api/reports", { patient, lang: "fr" })).json();
  assert.match(report.body, /\| Pouls \|/);
  assert.equal(report.validated, null, "a new report is a draft");
  assert.deepEqual((await (await demo.open(list)).json()).map(({ id }) => id), [report.id], "the report is saved");
  assert.equal(await status(stranger, list), 404);
  assert.ok((await (await demo.post("/api/draft", { patient, lang: "ar" })).json()).text.length > 40);
}

/** Speaks to the app like the alarm box does. */
async function alarmBox() {
  const ask = (query = "", key) => fetch(`${base}/api/device${query}`, { headers: key ? { "X-Device-Key": key } : {} });
  assert.equal((await ask()).status, 401);
  const unknown = await ask("", "SMOKE-NOBODY-1");
  assert.equal(unknown.status, 200);
  assert.equal((await unknown.json()).state, "unpaired");
  const trial = await (await ask("?test=ringing&level=2")).json();
  assert.deepEqual([trial.ring, trial.line1, trial.line2], [true, "Patient Test", "URGENT 2/3"]);
  const press = (alert) => fetch(`${base}/api/device/ack`, { method: "POST", headers: { "X-Device-Key": "SMOKE-NOBODY-1" }, body: JSON.stringify({ alert }) });
  assert.equal((await (await press("test")).json()).state, "seen");
  assert.equal((await press("anything")).status, 403);
}

async function assistant(person) {
  const answer = await person.ask({ lang: "en", messages: [{ role: "user", content: "What is a normal temperature?" }] });
  assert.equal(answer.headers.get("x-answer-source"), process.env.SMOKE_URL ? answer.headers.get("x-answer-source") : "saved");
  assert.ok((await answer.text()).length > 40);
  assert.equal((await person.ask({ messages: [] })).status, 400);
  assert.equal((await person.ask({ messages: [{ role: "user", content: "x".repeat(1001) }] })).status, 400);
  const statuses = [];
  for (let i = 0; i < 20; i++) statuses.push((await person.ask({ messages: [] })).status);
  assert.equal(statuses.at(-1), 429, "20 questions a minute");
}

try {
  let ready = false;
  for (let i = 0; i < 60 && !ready; i++) {
    ready = await fetch(`${base}/api/ready`).then((r) => r.ok, () => false);
    if (!ready) await new Promise((resolve) => setTimeout(resolve, 500));
  }
  assert.ok(ready, "the app did not become ready");
  await publicPages();
  await closedToVisitors();
  const doctor = await accounts();
  const demo = await demoAndPrivacy(doctor);
  await reports(demo, doctor);
  await alarmBox();
  await assistant(demo);
  console.log("Smoke test passed.");
} finally {
  server?.kill();
}
