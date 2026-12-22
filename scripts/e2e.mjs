// End-to-end tests: a real Chrome opens the built app and does what people do,
// in the three languages at the same time, with two people when the story needs
// two (the doctor on a computer, the patient on a phone).
// `pnpm build && pnpm e2e` (PHOTOS=folder keeps a picture of the last screens). Invented patients, database in memory, no AI.
import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { BASE, button, DICTS, openChrome, startApp, Tab } from "./chrome.mjs";

const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const SUBMIT = 'V("form button:not([type=button])").at(-1)';
let server, browser;

class Screen extends Tab {
  problems = [];

  static async start(lang, phone = false) {
    const { browserContextId } = await browser.send("Target.createBrowserContext");
    const screen = await Screen.open(browser, lang, browserContextId, phone);
    opened.getStore().push({ browserContextId, screen });
    // Anything the browser complains about is kept, and fails the test.
    await screen.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `window.problems = []; addEventListener("error", (e) => problems.push(e.message)); addEventListener("unhandledrejection", (e) => problems.push(String(e.reason)));
        const old = console.error; console.error = (...all) => { problems.push(all.join(" ").slice(0, 300)); old(...all); };`,
    });
    return screen;
  }

  /** No error, the right direction, and nothing wider than the screen. */
  async healthy() {
    const { dir, wide, problems } = await this.run('return { dir: document.documentElement.dir, wide: document.documentElement.scrollWidth - innerWidth, problems }');
    assert.equal(dir, this.lang === "ar" ? "rtl" : "ltr");
    const where = await this.run("return location.pathname");
    assert.ok(wide <= 0, `${where}: ${wide} px too wide`);
    // GitHub's machine has no graphics card: the page must work without its 3D body.
    const no3d = await this.run('return !document.createElement("canvas").getContext("webgl2")');
    assert.deepEqual(problems.filter((problem) => !(no3d && problem.includes("WebGL"))), [], where);
  }

  /** The rules of WCAG 2 A and AA that a program can check. */
  async accessible() {
    await this.run(AXE);
    const found = await this.run(`
      await Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => 0)));
      const { violations } = await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] });
      return violations.map(({ id, nodes }) => location.pathname + " " + id + ": " + nodes.slice(0, 3).map((n) => n.target.join(" ") + " " + (n.any[0]?.message ?? "")).join(" | "));`);
    assert.deepEqual(found, []);
  }

  async photo(name) {
    const { data } = await this.send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(process.env.PHOTOS, `${name}.png`), Buffer.from(data, "base64"));
  }

  type = (field, value) => this.run(`set(V(${JSON.stringify(field)})[0], ${JSON.stringify(value)})`);
  api = (path) => this.run(`return (await fetch(${JSON.stringify(path)})).json()`);
}

/** A doctor in the demo, with Hédi's file. */
async function demoDoctor(lang) {
  const doctor = await Screen.start(lang);
  await doctor.go("", "T(t.home.demo)");
  await doctor.click('T(t.home.demo).closest("button")');
  await doctor.until('location.pathname.endsWith("/doctor") && T(t.doctor.open)');
  const { files } = await doctor.api("/api/live");
  const hedi = files.find(({ name }) => name === DICTS[lang].demoPatients.hedi.name).id;
  return { doctor, hedi, file: (tab = "") => `/doctor/patients/${hedi}${tab}` };
}

async function invited(lang, doctor, file) {
  await doctor.go(file("/profile"), "T(t.file.inviteCreate)");
  await doctor.click(button("t.file.inviteCreate"));
  await doctor.until('V("main img").length');
  const code = await doctor.run('return V("main img")[0].alt.split("/").at(-1)');
  const patient = await Screen.start(lang, true);
  await patient.go(`/join/${code}`, "T(t.auth.demoButton)");
  await patient.click(button("t.auth.demoButton"));
  await patient.until("T(t.patient.feelTitle)");
  return patient;
}

const seek = (doctor, hour) => doctor.run(`const s = V("input[type=range]")[0]; set(s, ${hour}); await new Promise((r) => setTimeout(r, 100)); s.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true }))`);

const JOURNEYS = {
  "E2E-01 a visitor reads every public page, on a computer and a phone": async (lang) => {
    await Promise.all([false, true].map(async (phone) => {
      const visitor = await Screen.start(lang, phone);
      for (const page of ["/login", "/signup", "/glossary", "/evaluation", "/training", "/guide/start"]) {
        await visitor.go(page, 'V("h1").length');
        await visitor.healthy();
      }
    }));
  },

  "E2E-02 a doctor creates an account, makes a mistake, leaves and comes back": async (lang) => {
    const doctor = await Screen.start(lang);
    const email = `e2e-${lang}@example.com`;
    const fill = async (values) => { for (const [name, value] of Object.entries(values)) await doctor.type(`input[name=${name}]`, value); };
    await doctor.go("/signup", 'V("form").length');
    await fill({ name: "Dr E2E", email, password: "short" });
    await doctor.click(SUBMIT);
    await doctor.until("T(t.errors.password)");
    await fill({ password: "a long password" });
    await doctor.click(SUBMIT);
    await doctor.until("T(t.doctor.emptyTitle)");
    await doctor.go("/doctor/account", button("t.nav.logout"));
    await doctor.click(button("t.nav.logout"));
    await doctor.until('!location.pathname.includes("/doctor")');
    assert.equal(await doctor.run('return (await fetch("/api/live")).status'), 401, "the door is closed");
    await doctor.go("/login", 'V("form").length');
    await fill({ email, password: "not the password" });
    await doctor.click(SUBMIT);
    await doctor.until("T(t.errors.login)");
    await fill({ email, password: "a long password" });
    await doctor.click(SUBMIT);
    await doctor.until("T(t.doctor.emptyTitle)");
  },

  "E2E-03 the twin alerts, the patient says \"I feel well\", the doctor sees the contradiction": async (lang) => {
    const { doctor, file } = await demoDoctor(lang);
    const patient = await invited(lang, doctor, file);
    await doctor.go(file(), "T(t.twin.start)");
    await seek(doctor, 11);
    assert.equal(await patient.run("return Boolean(T(t.patient.changed))"), false, "calm at hour 11");
    await seek(doctor, 12);
    await patient.until("T(t.patient.changed)");
    await patient.healthy();
    await patient.click(button("t.patient.feelings.well"));
    await doctor.until('V("dialog[open]").length && T(t.silent.why, "dialog *")');
    await doctor.healthy();
  },

  "E2E-04 a patient cannot breathe: the doctor is warned until someone takes care": async (lang) => {
    const { doctor, file } = await demoDoctor(lang);
    const patient = await invited(lang, doctor, file);
    await patient.click(button("t.patient.feelings.breath"));
    await doctor.go("/doctor", "T(t.doctor.dangerCare)");
    assert.equal(await patient.run('return V("a[href=\'tel:190\']").length > 0'), true, "190 is one touch away");
    const waiting = async () => (await doctor.api("/api/live")).files.filter(({ danger }) => danger).length;
    const count = await waiting();
    await doctor.click(button("t.doctor.dangerCare"));
    for (let i = 0; i < 25 && (await waiting()) === count; i++) await new Promise((r) => setTimeout(r, 200));
    assert.equal(await waiting(), count - 1);
  },

  "E2E-05 the AI writes a draft, only the doctor makes it final": async (lang) => {
    const { doctor, file } = await demoDoctor(lang);
    await doctor.go(file("/reports"), "T(t.report.create)");
    await doctor.click(button("t.report.create"));
    await doctor.until('T(t.report.validate) && T(t.report.draft, "main *")');
    await doctor.click(button("t.report.validate"));
    await doctor.until('!T(t.report.validate, "main button, main button *")');
    assert.equal(await doctor.run('return Boolean(T(t.report.edit, "main button, main button *"))'), false, "a final report cannot be changed");
    await doctor.healthy();
  },

  "E2E-06 the alarm box rings, and the button stops it": async (lang) => {
    const { doctor, hedi, file } = await demoDoctor(lang);
    const key = `E2E-BOX-${lang}-0001`;
    const box = async (path = "", init = {}) => (await fetch(`${BASE}/api/device${path}`, { ...init, headers: { "X-Device-Key": key } })).json();
    assert.equal((await box()).state, "unpaired");
    await doctor.go("/doctor/box", 'V("#box-code").length');
    await doctor.type("#box-code", key);
    await doctor.click(SUBMIT);
    await doctor.until("T(t.box.unlink)");
    await doctor.run(`const { files } = await (await fetch("/api/live")).json(); T(files.find((f) => f.id === "${hedi}").name, "main label *").closest("label").click()`);
    await doctor.go(file(), "T(t.twin.start)");
    await seek(doctor, 30);
    let ringing;
    for (let i = 0; i < 25 && !(ringing = await box()).ring; i++) await new Promise((r) => setTimeout(r, 200));
    assert.equal(ringing.ring, true);
    assert.match(ringing.line1, /^[ -~]{1,16}$/);
    await box("/ack", { method: "POST", body: JSON.stringify({ alert: ringing.alert }) });
    const answer = await box();
    assert.ok(answer.alert !== ringing.alert || answer.ring === false, "this alert no longer rings");
  },

  "E2E-07 the internet stops and comes back": async (lang) => {
    const { doctor } = await demoDoctor(lang);
    const network = (offline) => doctor.send("Network.emulateNetworkConditions", { offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await doctor.send("Network.enable");
    await network(true);
    await doctor.until("T(t.errors.offline)");
    assert.equal(await doctor.run("return Boolean(T(t.doctor.open))"), true, "the last known data stay on screen");
    await network(false);
    await doctor.until("!T(t.errors.offline)");
  },

  "E2E-08 accessibility rules (WCAG 2.1 A and AA) on the main screens": async (lang) => {
    const { doctor, file } = await demoDoctor(lang);
    const patient = await invited(lang, doctor, file);
    const visitor = await Screen.start(lang);
    const check = async (screen, pages) => { for (const [page, ready] of pages) { await screen.go(page, ready); await screen.accessible(); } };
    await Promise.all([
      check(visitor, [["/login", 'V("form").length'], ["/signup", 'V("form").length'], ["/glossary", 'V("h1").length'], ["/evaluation", 'V("table").length']]),
      check(doctor, [["/doctor", 'V("main h1").length'], [file("/overview"), "T(t.context.analyse)"], [file("/reports"), "T(t.report.create)"], ["/doctor/box", 'V("#box-code").length']]),
      check(patient, [["/patient", "T(t.patient.feelTitle)"], ["/patient/measures", 'V("main li").length']]),
    ]);
  },
};

before(async () => {
  [server, browser] = await Promise.all([startApp(), openChrome()]);
});
after(() => {
  browser?.close();
  server?.kill();
});

const only = process.argv[2]; // `pnpm e2e 03`
// The heavy 3D pages of a finished story must not slow the next ones down.
const opened = new AsyncLocalStorage();
const play = (name, lang) => opened.run([], async () => {
  try {
    await JOURNEYS[name](lang);
  } finally {
    if (process.env.PHOTOS) await Promise.all(opened.getStore().map(({ screen }, i) => screen.photo(`${name.slice(0, 6)}-${lang}-${i + 1}`)));
    await Promise.all(opened.getStore().map(({ browserContextId }) => browser.send("Target.disposeBrowserContext", { browserContextId })));
  }
});

const NAMES = { fr: "Français", en: "English", ar: "العربية" };
describe("End to end, in a real browser", { concurrency: true, timeout: 400000 }, () => {
  for (const lang of Object.keys(DICTS))
    describe(NAMES[lang], { concurrency: availableParallelism() > 4 ? 2 : 1 }, () => {
      for (const name of Object.keys(JOURNEYS)) if (!only || name.includes(`-${only}`)) test(name, { timeout: 120000 }, () => play(name, lang));
    });
});
