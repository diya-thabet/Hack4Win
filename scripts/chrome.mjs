// Drives the Chrome of this computer without any library.
// Used by the pictures of the manual and by the end-to-end tests.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ar } from "../src/i18n/ar.ts";
import { en } from "../src/i18n/en.ts";
import { fr } from "../src/i18n/fr.ts";

export const DICTS = { fr, en, ar };
export const BASE = "http://localhost:3100";
const CHROME = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((path) => path && existsSync(path));
assert.ok(CHROME, "Chrome not found: set CHROME to its path");
export const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Ready in every page: V finds what is visible, T the smallest thing that says these words. */
const HELPERS = (t) => `
  window.t = ${JSON.stringify(t)};
  window.V = (css) => [...document.querySelectorAll(css)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden");
  window.T = (text, css = "body *") => { const part = text.split("{")[0] || text.split("}").at(-1); return V(css).filter((e) => e.textContent.includes(part) && ![...e.children].some((c) => c.textContent.includes(part))).at(0); };
  window.set = (e, value) => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set.call(e, value); e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); };
`;

export async function openChrome() {
  const profile = mkdtempSync(join(tmpdir(), "shots-"));
  const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--mute-audio", "--enable-unsafe-swiftshader", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--disable-background-timer-throttling", "about:blank"], { stdio: "ignore" });
  const file = join(profile, "DevToolsActivePort");
  for (let i = 0; i < 100 && !existsSync(file); i++) await pause(100);
  await pause(200);
  const [port, path] = readFileSync(file, "utf8").trim().split("\n");
  const socket = new WebSocket(`ws://127.0.0.1:${port}${path}`);
  await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));
  const waiting = new Map();
  const heard = new Map(); // what Chrome tells without being asked
  let last = 0;
  socket.addEventListener("message", ({ data }) => {
    const { id, result, error, method, params, sessionId } = JSON.parse(data);
    if (method) return heard.get(`${sessionId} ${method}`)?.(params);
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
  return { send, on: (sessionId, method, react) => heard.set(`${sessionId} ${method}`, react), close: () => chrome.kill() };
}

export class Tab {
  static async open(browser, lang, context, phone = false) {
    const tab = new this();
    const { targetId } = await browser.send("Target.createTarget", { url: "about:blank", browserContextId: context, newWindow: true });
    const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
    Object.assign(tab, { lang, phone, on: (method, react) => browser.on(sessionId, method, react), send: (method, params) => browser.send(method, params, sessionId) });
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
}

export const button = (words) => `T(${words}, "button, button *").closest("button")`;
export const link = (words) => `T(${words}, "a, a *").closest("a")`;

/** The built app with invented patients and a database in memory. */
export async function startApp(more = {}) {
  const env = { ...process.env, DEMO_MODE: "true", ...more, LOCAL_DB: "memory", DATABASE_URL: "" };
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3100"], { env, stdio: ["ignore", "ignore", "inherit"] });
  for (let i = 0; i < 100 && !(await fetch(`${BASE}/api/ready`).then((r) => r.ok, () => false)); i++) await pause(300);
  return server;
}
