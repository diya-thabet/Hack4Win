// Takes every picture of the manual, in the three languages, and measures where
// the numbers go. Run it again when a screen changes: `pnpm build && pnpm shots`.
// It uses the Chrome of this computer, invented patients and a database in memory.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ar } from "../src/i18n/ar.ts";
import { en } from "../src/i18n/en.ts";
import { fr } from "../src/i18n/fr.ts";

const DICTS = { fr, en, ar };
const BASE = "http://localhost:3100";
const LIST = "src/lib/guide-shots.json";
const CHROME = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((path) => path && existsSync(path));
assert.ok(CHROME, "Chrome not found: set CHROME to its path");
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Ready in every page: V finds what is visible, T the smallest thing that says these words. */
const HELPERS = (t) => `
  window.t = ${JSON.stringify(t)};
  window.V = (css) => [...document.querySelectorAll(css)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden");
  window.T = (text, css = "body *") => { const part = text.split("{")[0] || text.split("}").at(-1); return V(css).filter((e) => e.textContent.includes(part) && ![...e.children].some((c) => c.textContent.includes(part))).at(0); };
  window.set = (e, value) => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, value); e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); };
`;

async function openChrome() {
  const profile = mkdtempSync(join(tmpdir(), "shots-"));
  const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--mute-audio", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--disable-background-timer-throttling", "about:blank"], { stdio: "ignore" });
  const file = join(profile, "DevToolsActivePort");
  for (let i = 0; i < 100 && !existsSync(file); i++) await pause(100);
  await pause(200);
  const [port, path] = readFileSync(file, "utf8").trim().split("\n");
  const socket = new WebSocket(`ws://127.0.0.1:${port}${path}`);
  await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));
  const waiting = new Map();
  let last = 0;
  socket.addEventListener("message", ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    const answer = waiting.get(id);
    waiting.delete(id);
    if (error) answer?.reject(new Error(error.message));
    else answer?.resolve(result);
  });
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      waiting.set(++last, { resolve, reject });
      socket.send(JSON.stringify({ id: last, method, params, sessionId }));
    });
  return { send, close: () => chrome.kill() };
}

class Tab {
  static async open(browser, lang, context, phone = false) {
    const tab = new Tab();
    const { targetId } = await browser.send("Target.createTarget", { url: "about:blank", browserContextId: context, newWindow: true });
    const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
    Object.assign(tab, { lang, phone, send: (method, params) => browser.send(method, params, sessionId) });
    await tab.send("Page.enable");
    await tab.send("Page.addScriptToEvaluateOnNewDocument", { source: HELPERS(DICTS[lang]) });
    await tab.size(phone ? 900 : 860);
    return tab;
  }

  size(height, width = this.phone ? 390 : 1280) {
    this.height = height;
    this.width = width;
    return this.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: this.phone ? 2 : 1.5, mobile: false });
  }

  async run(code) {
    const { result, exceptionDetails } = await this.send("Runtime.evaluate", { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(`${this.lang}: ${exceptionDetails.exception?.description ?? exceptionDetails.text}\n   in ${code.slice(0, 200)}`);
    return result.value;
  }

  async until(test, what = test) {
    for (let i = 0; i < 150; i++) {
      if (await this.run(`return Boolean(${test})`).catch(() => false)) return;
      await pause(200);
    }
    throw new Error(`${this.lang}: waited too long for ${what}`);
  }

  async go(path, ready) {
    await this.send("Page.navigate", { url: `${BASE}/${this.lang}${path}` });
    await this.until(`location.pathname.startsWith("/${this.lang}${path}") && document.readyState === "complete" && ${ready}`);
    await pause(700); // the page becomes interactive
  }

  click = (element) => this.run(`(${element}).click()`);

  /** `clip`: the elements the picture must hold. `marks`: what each number points at. */
  async shot(id, marks, { clip, height, pad = 36 } = {}) {
    if (height) await this.size(height);
    await pause(300);
    if (clip) await this.run(`const box = [${clip}][0]; scrollTo(0, 0); scrollBy(0, box.getBoundingClientRect().top - 60)`);
    else await this.run("scrollTo(0, 0)");
    await pause(900);
    const { area, points } = await this.run(`
      document.activeElement?.blur();
      const rects = [${clip ?? ""}].map((e) => e.getBoundingClientRect());
      const area = rects.length
        ? { x: Math.max(0, Math.min(...rects.map((r) => r.left)) - ${pad}), y: Math.max(0, Math.min(...rects.map((r) => r.top)) - ${pad / 2}), right: Math.min(innerWidth, Math.max(...rects.map((r) => r.right)) + ${pad}), bottom: Math.min(innerHeight, Math.max(...rects.map((r) => r.bottom)) + ${pad / 2}) }
        : { x: 0, y: 0, right: innerWidth, bottom: innerHeight };
      const menu = ${this.phone || pad === 0} ? null : V("aside").at(0)?.getBoundingClientRect(); // never a slice of the menu
      if (rects.length && menu) menu.left > 0 ? (area.right = Math.min(area.right, menu.left)) : (area.x = Math.max(area.x, menu.right));
      const rtl = document.documentElement.dir === "rtl";
      const found = [${marks.map((mark) => `() => ${mark}`).join(",")}].map((find, i) => { const e = find(); if (!e) throw new Error("${id}: nothing for number " + (i + 1)); return e; });
      // Beside the words, or on the corner of a button: the number must hide nothing.
      const corner = (e) => e.tagName === "BUTTON" || e.matches(".btn") || ${this.phone} && e.tagName !== "H1" && !e.matches("input");
      const place = (e) => { const r = e.getBoundingClientRect(); const out = corner(e) ? 2 : ${this.phone ? 6 : 17}; return [rtl ? r.right + out : r.left - out, corner(e) ? r.top - 2 : r.top + Math.min(r.height / 2, 22)]; };
      return { area, points: found.map(place) };`);
    const w = area.right - area.x;
    const h = area.bottom - area.y;
    const edge = this.phone ? 14 : 18; // half a number: never cut by the side of the picture
    const inside = (value, size) => (Math.min(size - edge, Math.max(edge, value)) / size) * 100;
    for (const [i, [x, y]] of points.entries()) assert.ok(x > area.x - 20 && x < area.right + 20 && y > area.y && y < area.bottom, `${this.lang} ${id}: number ${i + 1} is outside the picture`);
    const { data } = await this.send("Page.captureScreenshot", { format: "webp", quality: 78, clip: { x: area.x + (await this.run("return scrollX")), y: area.y + (await this.run("return scrollY")), width: w, height: h, scale: 1 } });
    writeFileSync(`public/guide/${this.lang}/${id.replace("/", "-")}.webp`, Buffer.from(data, "base64"));
    (taken[id] ??= {})[this.lang] = { w: Math.round(w), h: Math.round(h), marks: points.map(([x, y]) => [inside(x - area.x, w), inside(y - area.y, h)].map((value) => Math.round(value * 10) / 10)) };
  }
}

const taken = {};
const MAIN = 'V("main > *")[0]';
const button = (words) => `T(${words}, "button, button *").closest("button")`;
const link = (words) => `T(${words}, "a, a *").closest("a")`;

async function publicScreens(tab) {
  await tab.go("", 'V(".film-tap").length');
  await tab.until('V("section[data-film] > [role=img]:not(.opacity-0) canvas").length');
  await pause(1500);
  await tab.shot("start/enter", ['V(".film-tap")[0]', button("t.film.play"), button("t.film.skip"), 'V("header nav a")[0]'], { height: 780 });
  await tab.go("/evaluation", 'V("table").length');
  await tab.shot("how/proof", ['V("tbody th")[0]', "T(t.proof.methods.twin)", button("t.proof.run")], { clip: 'V("main section")[0]' });
  await tab.go("/signup", 'V("form").length');
  await tab.click('document.querySelector("input[value=patient]")');
  await tab.shot("start/account", ['V("fieldset legend")[0]', 'V("input[name=email]")[0]', 'V("input[name=code]")[0]'], { clip: 'V("form")[0]', height: 980 });
}

async function training(tab) {
  const start = async () => {
    await tab.until("T(t.training.start)");
    await pause(500);
    await tab.click(button("t.training.start"));
    await tab.until("T(t.training.alert)");
  };
  await tab.go("/training", "T(t.training.start)");
  await start();
  await pause(8000);
  await tab.click(button("t.training.ask"));
  await tab.shot("training/case", ["T(t.training.cases.operated.story)", button("t.training.alert"), button("t.training.ask"), "V(\"section section .term\")[0]"], { clip: 'V("main > div > section")[0]' });
  await tab.click(button("t.training.alert"));
  await tab.until("T(t.training.next)");
  await tab.click(button("t.training.next"));
  await start();
  await tab.click(button("t.training.alert")); // on purpose: the results show a mistake too
  await tab.until("T(t.training.next)");
  await tab.click(button("t.training.next"));
  await start();
  await tab.until("T(t.training.toListen)");
  await tab.click(button("t.training.toListen"));
  await tab.until('V("textarea").length');
  await tab.run('set(V("textarea")[0], t.listen.phrases.understand + " " + t.listen.phrases.explore)');
  await pause(200);
  await tab.click(button("t.training.listen.check"));
  await tab.until("T(t.training.listen.results)");
  await tab.shot("training/listen", ['V(".bubble")[0]', 'V("textarea")[0]', 'V("[role=status] h2")[0]'], { clip: 'V("main > section")[0]' });
  await tab.click(button("t.training.listen.results"));
  await tab.until("T(t.training.discuss)");
  await tab.shot("training/results", ['V("main h1")[0]', 'V("main section ul li")[0]', "T(t.training.discuss)"], { clip: 'V("main > section")[0]', height: 1000 });
}

async function doctorAndPatient(doctor, patient) {
  const seek = (hour) => doctor.run(`const s = V("input[type=range]")[0]; set(s, ${hour}); await new Promise((r) => setTimeout(r, 100)); s.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true }))`);
  await doctor.go("", "T(t.home.demo)");
  await doctor.click('T(t.home.demo).closest("button")');
  await doctor.until('location.pathname.endsWith("/doctor") && T(t.doctor.open)');
  await pause(1000);
  const files = await doctor.run('return (await (await fetch("/api/live")).json()).files.map(({ id, name }) => [name, id])');
  const { hedi: h, salma: k } = DICTS[doctor.lang].demoPatients;
  const [hedi, salma, fatma, mongi, amira] = [h.name, k.name, "Fatma R.", "Mongi T.", "Amira S."].map((name) => files.find(([other]) => other === name)?.[1] ?? assert.fail(`no patient ${name}`));
  const file = (id, tab = "") => `/doctor/patients/${id}${tab}`;

  await doctor.shot("start/menu", ['V("aside nav a")[0]', 'V("aside select, aside [lang], aside details")[0]', 'V("aside a[target]")[0]', 'V("aside .epicure")[0]'], { height: 760 });
  await doctor.shot("today/list", ['V("main h1")[0]', 'V("main ul li h2")[0]', link("t.doctor.open"), "T(t.messages.title, \"main h2\")"], { clip: MAIN, height: 900 });
  await doctor.go("/doctor/patients", 'V("main li").length');
  await doctor.shot("patients/list", ['V("main input")[0]', 'V("main li")[0]', link("t.doctor.add"), link("t.box.title")], { clip: MAIN, height: 760 });
  await doctor.go("/doctor/patients/new", 'V("form").length');
  await doctor.shot("patients/add", ['V("#profile-context")[0]', 'V("fieldset legend")[0]', button("t.file.create")], { clip: 'V("main h1")[0], V("main form")[0]', height: 1000 });
  await doctor.go(file(hedi, "/profile"), "T(t.file.inviteCreate)");
  await doctor.click(button("t.file.inviteCreate"));
  await doctor.until('V("main img").length');
  await doctor.shot("patients/invite", ['V("main img")[0]', 'V("main p.carved")[0]', button("t.file.inviteNew")], { clip: 'V("main img")[0].closest("section")' });
  const code = await doctor.run('return V("main img")[0].alt.split("/").at(-1)');

  await patient.go(`/join/${code}`, "T(t.auth.demoButton)");
  await patient.click(button("t.auth.demoButton"));
  await patient.until("T(t.patient.feelTitle)");
  await pause(800);
  await patient.shot("patient/today", ['V("main h1")[0]', "T(t.patient.emergency)", "T(t.patient.feelTitle)"], { height: 960 });

  await doctor.go(file(hedi), "T(t.twin.start)");
  await seek(14);
  await doctor.until('T(t.twin.futureSee) && V("main section.film [role=img]:not(.opacity-0) canvas").length');
  await pause(2500); // the wave of the alert passes
  await doctor.shot("file/body", ['V("main section.film h1")[0]', 'V("main section.film .term")[0]', 'V("main section.film [role=img]")[0]', button("t.twin.resume")], { clip: 'V("main section.film h1")[0].closest("section"), V("main section.film [role=img]")[0]', height: 760, pad: 0 });
  await doctor.shot("file/future", ["T(t.twin.future)", button("t.twin.futureSee"), "T(t.twin.hospital, \"main section.film button\")", "T(t.twin.twin, \"main section.film button\")", 'V("input[type=range]")[0]'], { clip: 'T(t.twin.future).closest("div.mt-4"), V("input[type=range]")[0].closest("div.mt-4")' });

  await patient.until("T(t.patient.changed)");
  await patient.shot("patient/alert", ['V("main h1")[0]', 'V("main h1 .hint")[0]', "T(t.patient.feelTitle)"], { height: 960 });
  await patient.go("/patient/measures", 'V("main li").length');
  await patient.shot("patient/measures", ['V("main li .term")[0]', 'V("main li [aria-hidden]")[0]', 'T(t.levels.high, "main li:nth-of-type(2) *")'], { height: 900 });
  await patient.go("/patient/account", "T(t.privacy.title)");
  await patient.shot("patient/privacy", ["T(t.privacy.title)", 'V("main input[type=checkbox]")[0]'], { clip: 'T(t.privacy.title).closest("section")', height: 1000, pad: 14 });
  await patient.go("/patient", "T(t.patient.feelings.well)");
  await patient.click(button("t.patient.feelings.well"));
  await doctor.until('V("dialog[open]").length');
  await doctor.shot("file/silent", ['V("dialog .bg-calm-soft")[0]', 'V("dialog .bg-alert-soft")[0]'], { clip: 'V("dialog")[0]', pad: 0 });

  await doctor.go(file(hedi, "/measures"), 'V("main svg[role=img]").length');
  await doctor.shot("file/measures", ['V("main .term")[0]', 'V("main svg[role=img]")[0]', "T(t.twin.begin)"], { clip: 'V("main svg[role=img]")[0].closest("section")' });
  await doctor.go(file(hedi, "/overview"), "T(t.context.analyse)");
  await doctor.click(button("t.context.analyse"));
  await doctor.until('V("main .prose").length');
  await doctor.shot("overview/links", ['T(t.context.analyse).closest("section").querySelector("li")', button("t.context.analyse")], { clip: 'T(t.context.analyse).closest("section")' });
  await doctor.go(file(salma, "/overview"), "T(t.context.analyse)");
  await doctor.shot("overview/facts", ['V("main section li span")[0]', "T(t.context.groups.voice)", "T(t.context.groups.mind)"], { clip: 'V("main section")[0]', height: 1000 });
  await doctor.go(file(mongi, "/overview"), "T(t.context.decisions)");
  await doctor.shot("overview/decide", ["T(t.context.ideas[0])", 'V("main form input")[0]', "T(t.context.decisions)"], { clip: "T(t.context.decisions).closest(\"section\")" });
  await doctor.go(file(salma, "/messages"), "T(t.listen.skills.name)");
  await doctor.shot("messages/write", ['V("main .bubble")[0].parentElement', 'V("main section .bg-calm-soft p")[0]', button("t.listen.skills.understand"), 'V("main form input")[0]'], { clip: 'V("main form")[0].closest("section")' });
  await doctor.go(file(amira, "/messages"), "T(t.listen.run)");
  await doctor.click(button("t.listen.run"));
  await doctor.until("T(t.listen.advice)");
  await doctor.shot("messages/listen", [button("t.listen.run"), "T(t.listen.run).closest(\"section\").querySelector(\"li\")", "T(t.listen.advice)"], { clip: 'T(t.listen.run).closest("section")', height: 1000 });

  await doctor.go("/doctor/assistant", 'V("main select").length');
  await doctor.run(`set(V("main select")[0], "${hedi}")`);
  await doctor.until("T(t.chat.fileIdeas[2])");
  await doctor.click(button("t.chat.fileIdeas[2]"));
  await doctor.until("T(t.chat.saved)");
  await pause(500);
  await doctor.shot("assistant/ask", ['V("main select")[0]', 'V("main .bubble")[0]', "T(t.chat.saved)", 'V("main form textarea, main form input")[0]'], { clip: MAIN, height: 860 });
  await doctor.go(file(fatma, "/reports"), "T(t.report.validate)");
  await doctor.shot("reports/draft", [button("t.report.create"), "T(t.report.draft)"], { clip: 'V("main article")[0].parentElement', height: 760 });
  await doctor.shot("reports/final", [button("t.report.validate"), button("t.report.edit"), button("t.report.print")], { clip: 'V("main article .prose > *").at(-1), V("main article footer")[0]' });

  await doctor.go("/doctor/box", 'V("main input[type=checkbox]").length');
  await doctor.run(`T((await (await fetch("/api/live")).json()).files.find((f) => f.id === "${hedi}").name, "main label *").closest("label").click()`);
  await doctor.until(`V("main .film button:not(:disabled)").length`);
  await pause(800);
  await doctor.shot("box/page", ['V("main input[type=checkbox]:checked")[0]', 'V("main .film p.font-mono")[0]', 'V("main .film button")[0]', 'V("#box-code")[0]'], { clip: MAIN, height: 900 });

  await patient.click(button("t.patient.feelings.breath"));
  await doctor.go("/doctor", "T(t.doctor.dangerCare)");
  await doctor.shot("today/danger", ['V("main section[role=alert] h2")[0]', link("t.doctor.dangerReply"), button("t.doctor.dangerCare")], { clip: 'T(t.doctor.dangerCare).closest("section")', height: 860 });
}

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3100"], { env: { ...process.env, DEMO_MODE: "true", LOCAL_DB: "memory", DATABASE_URL: "" }, stdio: ["ignore", "ignore", "inherit"] });
const browser = await openChrome();
try {
  for (let i = 0; i < 100 && !(await fetch(`${BASE}/api/ready`).then((r) => r.ok, () => false)); i++) await pause(300);
  const problems = [];
  await Promise.all(
    Object.keys(DICTS).map(async (lang) => {
      mkdirSync(`public/guide/${lang}`, { recursive: true });
      const context = async () => (await browser.send("Target.createBrowserContext")).browserContextId;
      const [visitor, student, doctor, patient] = await Promise.all([Tab.open(browser, lang, await context()), Tab.open(browser, lang, await context()), Tab.open(browser, lang, await context()), Tab.open(browser, lang, await context(), true)]);
      const results = await Promise.allSettled([publicScreens(visitor), training(student), doctorAndPatient(doctor, patient)]);
      problems.push(...results.filter(({ status }) => status === "rejected").map(({ reason }) => reason.message));
    }),
  );
  const before = JSON.parse(readFileSync(LIST, "utf8"));
  const all = { ...before };
  for (const [id, langs] of Object.entries(taken)) all[id] = { ...before[id], ...langs };
  const lines = Object.keys(all).sort().map((id) => `  ${JSON.stringify(id)}: ${JSON.stringify(all[id])}`);
  writeFileSync(LIST, `{\n${lines.join(",\n")}\n}\n`);
  console.log(`${Object.values(taken).flatMap(Object.keys).length} pictures.`);
  if (problems.length > 0) {
    console.error(problems.join("\n"));
    process.exitCode = 1;
  }
} finally {
  browser.close();
  server.kill();
}
