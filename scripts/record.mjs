// Films the app for the presentation: the doctor's computer, the patient's phone
// beside it, a title for each scene. `pnpm build && pnpm record` (or `pnpm record 03 07`).
// Chrome films the pages and Chrome makes the videos: nothing to install.
// With `en`, everything is in English, in videos/en/.
// With `live`, Fanar really answers (needs the key of .env.local). Result: videos/.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ENGLISH } from "./record-en.mjs";
import { button, DICTS, link, openChrome, pause, startApp, Tab } from "./chrome.mjs";

const FRAMES = mkdtempSync(join(tmpdir(), "film-")).replaceAll("\\", "/");
const words = process.argv.slice(2);
const live = words.includes("live");
const LANG = words.includes("en") ? "en" : "fr";
const OUT = LANG === "en" ? "videos/en" : "videos";
/** The sentence in the language of the film. */
const tr = (text) => (LANG === "fr" ? text : (ENGLISH[text] ?? assert.fail(`no English for: ${text}`)));
const only = words.filter((word) => /^\d+$/.test(word));

/** A mouse that the audience can see. */
const MOUSE = `
  addEventListener("DOMContentLoaded", () => {
    const m = document.createElement("div");
    m.id = "film-mouse";
    m.popover = "manual";
    m.style.cssText = "position:fixed;inset:auto;margin:0;border:0;padding:0;width:30px;height:30px;overflow:visible;background:none;pointer-events:none;transition:left .7s cubic-bezier(.3,.7,.2,1),top .7s cubic-bezier(.3,.7,.2,1);left:" + (sessionStorage.mx || innerWidth * .6) + "px;top:" + (sessionStorage.my || innerHeight * .7) + "px";
    m.innerHTML = PHONE ? '<div style="width:34px;height:34px;margin:-17px;border-radius:50%;background:#8ed6e2aa;border:2px solid #fff;box-shadow:0 2px 8px #0006"></div>' : '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 2l15 11-7 1 4 7-3 1.500-4-7-5 5z" fill="#fff" stroke="#06222e" stroke-width="1.600" stroke-linejoin="round"/></svg>';
    document.body.append(m);
    // On a still page Chrome keeps its last picture for itself: a corner that changes a little makes it come out.
    const n = document.createElement("div");
    n.style.cssText = "position:fixed;left:0;bottom:0;width:2px;height:2px;pointer-events:none";
    document.body.append(n);
    setInterval(() => { n.style.background = n.style.background ? "" : "#8881"; }, 200);
  });
  window.point = async (e) => {
    const r0 = e.getBoundingClientRect();
    if (r0.top < 70 || r0.bottom > innerHeight - 70) { e.scrollIntoView({ block: "center", behavior: "smooth" }); await new Promise((r) => setTimeout(r, 800)); }
    const r = e.getBoundingClientRect(), m = document.querySelector("#film-mouse");
    if (m.matches(":popover-open")) m.hidePopover();
    m.showPopover(); // above an open window
    await new Promise((r) => setTimeout(r, 40));
    sessionStorage.mx = r.left + Math.min(r.width / 2, 260); sessionStorage.my = r.top + r.height / 2;
    m.style.left = sessionStorage.mx + "px"; m.style.top = sessionStorage.my + "px";
    await new Promise((r) => setTimeout(r, 780));
  };
  window.press = () => document.querySelector("#film-mouse")?.firstElementChild.animate([{ transform: "scale(1)" }, { transform: "scale(.6)" }, { transform: "scale(1)" }], 300);
`;

class Actor extends Tab {
  frames = [];

  static async enter(browser, lang, phone = false, dark = false) {
    const { browserContextId } = await browser.send("Target.createBrowserContext");
    const actor = await Actor.open(browser, lang, browserContextId, phone);
    Object.assign(actor, { folder: mkdtempSync(`${FRAMES}/a-`).replaceAll("\\", "/"), context: browserContextId, browser });
    await actor.send("Page.addScriptToEvaluateOnNewDocument", { source: MOUSE.replace("PHONE", phone) });
    await actor.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }] });
    await actor.size(phone ? 800 : 720);
    actor.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
      actor.send("Page.screencastFrameAck", { sessionId });
      const file = `${actor.folder}/${actor.frames.length}.jpg`;
      writeFileSync(file, Buffer.from(data, "base64"));
      actor.frames.push([metadata.timestamp * 1000, file]);
    });
    return actor;
  }

  film = () => this.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: 1920, maxHeight: 1620, everyNthFrame: 1 });
  leave = () => this.browser.send("Target.disposeBrowserContext", { browserContextId: this.context });

  /** Goes to a thing, waits a moment, presses it. */
  async press(element, rest = 700) {
    await this.until(element);
    await this.run(`const e = ${element}; await point(e); press(); await new Promise((r) => setTimeout(r, 160)); e.focus?.({ preventScroll: true }); e.click()`);
    await pause(rest);
  }

  show = (element, rest = 1500) => this.run(`await point(${element})`).then(() => pause(rest));
  scroll = async (element, rest = 1500) => { await this.run(`(${element}).scrollIntoView({ block: "center", behavior: "smooth" })`); await pause(700 + rest); };

  async write(field, text) {
    await this.run(`const e = ${field}; await point(e); press(); e.focus({ preventScroll: true })`);
    for (let i = 1; i <= text.length; i += 2) { await this.run(`set(${field}, ${JSON.stringify(text.slice(0, i + 1))})`); await pause(45); }
    await pause(400);
  }
}

const HOUR = 'V("input[type=range]")[0]';
const seek = (doctor, hour) => doctor.run(`const s = ${HOUR}; set(s, ${hour}); await new Promise((r) => setTimeout(r, 100)); s.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true }))`);
const BODY = 'V("main section.film [role=img]:not(.opacity-0) canvas").length';

async function demoDoctor(browser, lang = LANG, dark = false) {
  const doctor = await Actor.enter(browser, lang, false, dark);
  await doctor.go("", "T(t.home.demo)");
  await doctor.click('T(t.home.demo).closest("button")');
  await doctor.until('location.pathname.endsWith("/doctor") && T(t.doctor.open)');
  const { files } = await doctor.run('return (await fetch("/api/live")).json()');
  const id = (name) => files.find((file) => file.name === name)?.id ?? assert.fail(name);
  const people = { hedi: id(DICTS[lang].demoPatients.hedi.name), salma: id(DICTS[lang].demoPatients.salma.name), amira: id("Amira S."), mongi: id("Mongi T.") };
  return { doctor, file: (who, tab = "") => `/doctor/patients/${people[who]}${tab}`, people };
}

async function onPhone(browser, doctor, file) {
  await doctor.go(file("hedi", "/profile"), "T(t.file.inviteCreate)");
  await doctor.click(button("t.file.inviteCreate"));
  await doctor.until('V("main img").length');
  const code = await doctor.run('return V("main img")[0].alt.split("/").at(-1)');
  const patient = await Actor.enter(browser, doctor.lang, true);
  await patient.go(`/join/${code}`, "T(t.auth.demoButton)");
  await patient.click(button("t.auth.demoButton"));
  await patient.until("T(t.patient.feelTitle)");
  return patient;
}

// Each scene: its title, its actors (the second one is the phone), what happens,
// and `say("...")` for the sentence at the bottom.
const SCENES = {
  "01-film": ["Prêtez votre cœur à ce film", async (browser, start) => {
    const visitor = await Actor.enter(browser, LANG);
    await visitor.go("", 'V(".film-tap").length');
    await visitor.until('V("section[data-film] > [role=img]:not(.opacity-0) canvas").length');
    await pause(1200);
    const say = await start(visitor);
    say("Le visiteur prend son pouls et touche le bouton à chaque battement");
    await visitor.run('await point(V(".film-tap")[0])');
    for (let i = 0; i < 6; i++) { await visitor.run('press(); V(".film-tap")[0].click()'); await pause(860); }
    await visitor.press(button("t.film.playMine"), 0);
    await visitor.run('document.querySelector("#film-mouse").hidePopover()');
    say("Le corps bat à son rythme, puis son jumeau remarque ce que personne ne sent");
    await pause(31000);
  }],

  "02-jumeau": ["Le jumeau numérique donne l'alerte", async (browser, start) => {
    const { doctor } = await demoDoctor(browser);
    await doctor.go("/doctor", "T(t.doctor.open)");
    const say = await start(doctor);
    say("La journée du médecin : d'abord les patients qui ont besoin de lui");
    await pause(2500);
    await doctor.press(link("t.nav.patients"), 1200);
    await doctor.press('T(t.demoPatients.hedi.name, "main a, main a *").closest("a")', 0);
    await doctor.until(`T(t.twin.start) && ${BODY}`);
    say("Hédi, 67 ans, rentre d'une opération. Le jumeau connaît sa semaine normale");
    await pause(2500);
    await doctor.press(button("t.twin.start"), 0);
    say("48 heures de suivi, en accéléré");
    await doctor.until("T(t.twin.resume)");
    say("Heure 12 : le jumeau alerte. Le score de l'hôpital, NEWS2, est encore à 0");
    await pause(4500);
    await doctor.scroll("T(t.twin.hospital, \"main section.film *\")", 2500);
    say("Ce que le jumeau prévoit, avec sa marge d'erreur");
    await doctor.press(button("t.twin.futureSee"), 3500);
    say("Et si personne n'agit ?");
    await doctor.press(button("t.twin.resume"), 0);
    await doctor.until(`Number(${HOUR}.value) >= 30`);
    say("Heure 30 : le score de l'hôpital réagit à son tour, 18 heures plus tard (simulation)");
    await pause(9000);
  }],

  "03-je-vais-bien": ["« Je vais bien »", async (browser, start) => {
    const { doctor, file } = await demoDoctor(browser);
    const patient = await onPhone(browser, doctor, file);
    await doctor.go(file("hedi"), "T(t.twin.start)");
    await doctor.until(BODY);
    const say = await start(doctor, patient);
    say("À gauche, le médecin. À droite, le téléphone du patient");
    await pause(2500);
    await doctor.press(button("t.twin.start"), 0);
    await patient.until("T(t.patient.changed)");
    await pause(2500);
    say("Le patient ne sent rien");
    await patient.press(button("t.patient.feelings.well"), 0);
    await doctor.until('V("dialog[open]").length');
    say("Il dit aller bien. Son corps dit autre chose");
    await pause(6000);
    await patient.press(button("t.patient.barriers.fear"), 1500);
    say("Et voici ce qui le retient de consulter");
    await doctor.press(button("t.silent.close"), 1500);
    await doctor.scroll("T(t.silent.prepare)", 1500);
    say("L'IA propose un message. Le médecin le relit, et lui seul l'envoie");
    await doctor.press(button("t.silent.prepare"), 0);
    await say.waiting(doctor.until('V("main textarea").length'));
    await pause(6500);
    await doctor.press('V("main textarea")[0].parentElement.querySelector("button")', 0);
    await pause(5000);
  }],

  "04-ia-et-sources": ["Une IA qui montre ses sources", async (browser, start) => {
    const { doctor, file } = await demoDoctor(browser);
    await doctor.go(file("hedi"), "T(t.twin.start)");
    await seek(doctor, 14);
    await pause(1200);
    await doctor.go(file("hedi", "/overview"), "T(t.context.analyse)");
    const say = await start(doctor);
    say("Chaque fait du dossier porte un numéro. C'est tout ce que l'IA a le droit d'utiliser");
    await pause(4000);
    await doctor.scroll("T(t.context.analyse)", 800);
    await doctor.press(button("t.context.analyse"), 0);
    await say.waiting(doctor.until('V("main .prose").length'));
    await doctor.scroll('V("main .prose")[0]', 0);
    say("L'IA relie les faits, et cite le numéro de chacun. Tout peut être vérifié");
    await pause(6000);
    await doctor.go(file("hedi", "/reports"), "T(t.report.create)");
    say("Un compte rendu : les chiffres viennent du dossier, l'IA écrit la lecture");
    await doctor.press(button("t.report.create"), 0);
    await say.waiting(doctor.until("T(t.report.validate)"));
    await pause(3000);
    await doctor.run('scrollBy({ top: 620, behavior: "smooth" })');
    await pause(4000);
    say("C'est un brouillon, tant que le médecin ne l'a pas validé");
    await doctor.press(button("t.report.validate"), 0);
    await doctor.until('!T(t.report.validate, "main button, main button *")');
    await doctor.run('scrollTo({ top: 0, behavior: "smooth" })');
    await pause(4000);
  }],

  "05-epicurus": ["Epicurus, l'assistant", async (browser, start) => {
    const { doctor, people } = await demoDoctor(browser);
    const patient = await onPhone(browser, doctor, (who, tab) => `/doctor/patients/${people[who]}${tab}`);
    await doctor.go("/doctor/assistant", 'V("main select").length');
    await patient.go("/patient/assistant", 'V("main form").length');
    const say = await start(doctor, patient);
    say("Le médecin interroge le dossier. Le nom du patient n'est jamais envoyé à l'IA");
    await doctor.show('V("main select")[0]', 300);
    await doctor.run(`set(V("main select")[0], "${people.mongi}")`);
    await doctor.until("T(t.chat.fileIdeas[2])");
    await pause(900);
    await doctor.press(button("t.chat.fileIdeas[2]"), 0);
    await pause(500);
    await say.waiting(doctor.until("!T(t.chat.thinking)"));
    await doctor.until('!V("main form button").at(-1).disabled');
    await pause(3500);
    say("Le patient écrit une urgence : aucune IA ne répond, c'est le code qui dit d'appeler le 190");
    await patient.write('V("main form input")[0]', tr("J'ai mal à la poitrine"));
    await patient.press('V("main form button").at(-1)', 0);
    await patient.until('V("main a[href=\'tel:190\']").length');
    await pause(6000);
  }],

  "06-danger": ["Un message de danger ne se perd pas", async (browser, start) => {
    const { doctor, file } = await demoDoctor(browser);
    const patient = await onPhone(browser, doctor, file);
    await doctor.go("/doctor", "T(t.doctor.open)");
    const say = await start(doctor, patient);
    say("Le patient touche « J'ai du mal à respirer »");
    await pause(1500);
    await patient.press(button("t.patient.feelings.breath"), 0);
    await doctor.until("T(t.doctor.dangerCare)");
    say("Le message passe devant tous les autres, et y reste");
    await pause(4500);
    await doctor.press(button("t.doctor.dangerCare"), 0);
    say("Jusqu'à ce que le médecin s'en occupe");
    await pause(4000);
  }],

  "07-empathie": ["Mesurer l'écoute, sans juger", async (browser, start) => {
    const { doctor, file } = await demoDoctor(browser);
    await doctor.go(file("salma", "/messages"), "T(t.listen.skills.name)");
    const say = await start(doctor);
    say("L'application repère l'émotion restée sans réponse");
    await pause(3500);
    await doctor.press(button("t.listen.skills.understand"), 900);
    await doctor.press(button("t.listen.skills.support"), 1500);
    await doctor.press('V("main form button:not([type=button])").at(-1)', 2500);
    say("L'échelle ECCS, utilisée par les chercheurs, place chaque réponse");
    await doctor.go(file("amira", "/messages"), "T(t.listen.run)");
    await doctor.scroll("T(t.listen.run)", 600);
    await doctor.press(button("t.listen.run"), 0);
    await say.waiting(doctor.until("T(t.listen.advice)"));
    await doctor.scroll("T(t.listen.advice)", 0);
    say("Un miroir pour le médecin, jamais une note");
    await pause(6500);
  }],

  "08-boitier": ["Le boîtier d'alerte", async (browser, start) => {
    const { doctor, file, people } = await demoDoctor(browser);
    await doctor.go(file("hedi"), "T(t.twin.start)");
    await seek(doctor, 30);
    await pause(1200);
    await doctor.go("/doctor/box", 'V("#box-code").length');
    const say = await start(doctor);
    say("Le médecin choisit les patients à surveiller de près");
    await pause(2500);
    await doctor.press(`T(t.demoPatients.hedi.name, "main label *").closest("label")`, 0);
    await doctor.until('V("main .film button:not(:disabled)").length');
    say("Le boîtier ESP8266 affiche exactement ces quatre lignes, et sonne");
    await pause(5000);
    say("Un bouton : « j'ai vu ». Le son s'arrête, l'alerte reste au dossier");
    await doctor.press('V("main .film button")[0]', 4500);
    assert.ok(people.hedi);
  }],

  "09-formation": ["La même technologie forme les étudiants", async (browser, start) => {
    const student = await Actor.enter(browser, LANG);
    await student.go("/training", "T(t.training.start)");
    await student.until("T(t.training.start)");
    const say = await start(student);
    say("L'étudiant suit un patient virtuel et décide : alerter, ou attendre ?");
    await pause(2500);
    await student.press(button("t.training.start"), 0);
    await student.until("T(t.training.alert)");
    await pause(6500);
    await student.press(button("t.training.alert"), 0);
    await student.until("T(t.training.next)");
    say("Puis il compare avec le jumeau et avec le score de l'hôpital");
    await pause(6000);
    await student.press(button("t.training.next"), 1500);
    await student.press(button("t.training.start"), 0);
    say("Deuxième cas : un piège");
    await student.until("T(t.training.alert)");
    await pause(7500);
    await student.press(button("t.training.alert"), 0);
    await student.until("T(t.training.next)");
    say("Fausse alerte : il portait des cartons. Demander au patient d'abord");
    await pause(6000);
  }],

  "10-trois-langues": ["Trois langues, un mode d'emploi, des preuves", async (browser, start) => {
    const visitor = await Actor.enter(browser, "ar");
    const { doctor, file } = await demoDoctor(browser, "ar");
    await visitor.leave();
    await doctor.go(file("hedi"), "T(t.twin.start)");
    await seek(doctor, 14);
    await doctor.until(BODY);
    await pause(1500);
    const say = await start(doctor);
    say("Tout existe en arabe, de droite à gauche");
    await pause(5000);
    doctor.lang = LANG;
    say("Un mode d'emploi illustré, dans les trois langues");
    await doctor.go("/guide/file", 'V("h1").length');
    await pause(2500);
    await doctor.run('scrollBy({ top: 700, behavior: "smooth" })');
    await pause(3000);
    say("Chaque mot médical est expliqué simplement");
    await doctor.go("/glossary", 'V("h1").length');
    await pause(3500);
    say("« Comment on le sait ? » : nos résultats, les bons et les mauvais");
    await doctor.go("/evaluation", 'V("table").length');
    await pause(3500);
    say("De nouveaux patients virtuels, calculés devant vous");
    await doctor.press('V("main button.btn-main")[0]', 0);
    await pause(7000);
  }],
};

// The editing table: Chrome draws the frames at their hour and makes the video.
const EDITOR = `<!doctype html><title>x</title><body style="margin:0"><canvas width=1920 height=1080></canvas><script>
const c = document.querySelector("canvas"), g = c.getContext("2d");
const load = (url) => fetch(url).then((r) => r.blob()).then(createImageBitmap);
function box(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
class Reel {
  constructor(frames) { this.frames = frames; this.at = -1; this.ready = new Map(); }
  prepare(i) { return Promise.all(this.frames.slice(i, i + 30).map((frame, n) => { const k = i + n; if (!this.ready.has(k)) this.ready.set(k, load(frame[1]).then((b) => { this.ready.set(k, b); })); return this.ready.get(k); })); }
  /** Are the pictures of this moment, and of the next half second, loaded? */
  full(t, ahead) { let due = Math.max(0, this.at); while (due + 1 < this.frames.length && this.frames[due + 1][0] <= t) due++; this.prepare(due); for (let k = due; k <= Math.min(due + ahead, this.frames.length - 1); k++) if (!(this.ready.get(k) instanceof ImageBitmap)) return false; return true; }
  image(t) {
    let due = Math.max(0, this.at);
    while (due + 1 < this.frames.length && this.frames[due + 1][0] <= t) due++;
    this.prepare(due);
    let best = due; // the newest picture already loaded
    while (best > this.at && !(this.ready.get(best) instanceof ImageBitmap)) best--;
    if (best > this.at) { for (const [k, b] of this.ready) if (k < best && b instanceof ImageBitmap) { b.close(); this.ready.delete(k); } this.at = best; }
    return this.ready.get(this.at);
  }
}
function fit(image, x, y, w, h, r) { if (!(image instanceof ImageBitmap)) return; const s = Math.min(w / image.width, h / image.height), a = image.width * s, b = image.height * s; g.save(); box(x + (w - a) / 2, y + (h - b) / 2, a, b, r); g.clip(); g.imageSmoothingQuality = "high"; g.drawImage(image, x + (w - a) / 2, y + (h - b) / 2, a, b); g.restore(); }
async function make({ name, scenes }) {
  await document.fonts.ready;
  const rec = new MediaRecorder(c.captureStream(30), { mimeType: "video/mp4;codecs=avc1.640028", videoBitsPerSecond: 7e6 });
  const parts = []; rec.ondataavailable = (e) => parts.push(e.data);
  const back = () => { g.fillStyle = "#06222e"; g.fillRect(0, 0, 1920, 1080); };
  back(); rec.start(1000);
  for (const { title, number, reels, says, length } of scenes) {
    const films = reels.map((frames) => new Reel(frames));
    await Promise.all(films.map((film) => film.prepare(0)));
    await new Promise((done) => {
      const CARD = 1900;
      let t = 0, last = performance.now(), held = false;
      const timer = setInterval(() => {
        const step = performance.now() - last; last += step;
        // Late pictures stop the clock and the recording, never the synchronisation.
        const full = films.every((film) => film.full(t + step - CARD, held ? 15 : 0));
        if (!full) { if (!held) rec.pause(); held = true; return; }
        if (held) { rec.resume(); held = false; } else t += step;
        back();
        if (t < CARD) {
          g.globalAlpha = Math.min(1, t / 350, (CARD - t) / 250);
          g.textAlign = "left"; g.fillStyle = "#8ed6e2"; g.font = "600 38px Segoe UI"; g.fillText("MedTwin AI", 160, 470);
          g.fillStyle = "#fff"; g.font = "800 84px Segoe UI"; g.fillText(title, 160, 580, 1600); g.globalAlpha = 1; return;
        }
        const now = t - CARD, [main, phone] = films;
        if (phone) { fit(main.image(now), 40, 60, 1390, 860, 18); fit(phone.image(now), 1460, 40, 420, 900, 34); }
        else fit(main.image(now), 120, 24, 1680, 945, 18);
        const said = says.filter(([at]) => at <= now).at(-1);
        if (said) { g.globalAlpha = Math.min(1, (now - said[0]) / 300); g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "600 38px Segoe UI"; g.fillText(said[1], 960, 1035, 1800); g.globalAlpha = 1; }
        if (now >= length) { clearInterval(timer); done(); }
      }, 1000 / 30);
    });
  }
  await new Promise((r) => { rec.onstop = r; rec.stop(); });
  const { ok } = await fetch("/save?" + name, { method: "POST", body: new Blob(parts) });
  return ok;
}</script>`;

/** Serves the frames to the editing table, and receives the videos. */
const table = createServer(async (request, response) => {
  const path = decodeURIComponent(request.url);
  if (path === "/") return response.end(EDITOR);
  if (path.startsWith("/save?")) {
    const parts = [];
    for await (const part of request) parts.push(part);
    writeFileSync(`${OUT}/${path.slice(6)}.mp4`, Buffer.concat(parts));
    return response.end();
  }
  const file = path.slice(1);
  if (!file.startsWith(FRAMES)) return response.writeHead(404).end();
  response.end(readFileSync(file));
});

async function play(browser, name) {
  const [title, story] = SCENES[name];
  const says = [];
  const cuts = [];
  let actors, zero;
  await story(browser, async (...people) => {
    actors = people;
    await Promise.all(people.map((person) => person.film()));
    await pause(700);
    zero = Date.now();
    const say = (text) => says.push([Date.now() - zero, tr(text)]);
    // The AI writes for some seconds: the film keeps the first two.
    say.waiting = async (done) => {
      const from = Date.now() - zero + 2000;
      await done;
      const to = Date.now() - zero;
      if (to > from) cuts.push([from, to]);
    };
    return say;
  });
  const shorter = (at) => cuts.reduce((time, [from, to]) => time - Math.max(0, Math.min(at, to) - from), at);
  const length = shorter(Date.now() - zero);
  await Promise.all(actors.map((actor) => actor.send("Page.stopScreencast")));
  await Promise.all(actors.map((actor, i) => actor.send("Page.captureScreenshot", { format: "png" }).then(({ data }) => writeFileSync(`${OUT}/photos/${name}-${i + 1}.png`, Buffer.from(data, "base64")))));
  await Promise.all(actors.map((actor) => actor.leave()));
  console.log(`${name}: ${Math.round(length / 1000)} s, ${actors.map(({ frames }) => frames.length).join(" + ")} images`);
  // 30 pictures a second are enough, and only the last one before the start.
  const reel = ({ frames }) => {
    const timed = frames.map(([at, file]) => [shorter(at - zero), `/${file}`]);
    const first = Math.max(0, timed.findLastIndex(([at]) => at <= 0));
    return timed.slice(first).filter(([at], i, all) => i === all.length - 1 || Math.floor(at / 33) !== Math.floor(all[i + 1][0] / 33));
  };
  return { title: tr(title), says: says.map(([at, text]) => [shorter(at), text]), length, reels: actors.map(reel) };
}

mkdirSync(`${OUT}/photos`, { recursive: true });
const server = await startApp(live ? { DEMO_MODE: "false" } : {});
const browser = await openChrome();
const problems = [];
const cuts = {};
const LIST = `${OUT}/scenes.json`; // to edit again without filming again
try {
  const names = Object.keys(SCENES).filter((name) => only.length === 0 || only.some((number) => name.startsWith(number)));
  for (const name of names)
    try {
      cuts[name] = await play(browser, name);
    } catch (error) {
      problems.push(`${name}: ${error.message}`);
    }
  await new Promise((resolve) => table.listen(3199, "127.0.0.1", resolve));
  const film = async (name, scenes) => {
    const { browserContextId } = await browser.send("Target.createBrowserContext");
    const { targetId } = await browser.send("Target.createTarget", { url: "http://127.0.0.1:3199/", browserContextId, newWindow: true });
    const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
    await pause(800);
    const { exceptionDetails } = await browser.send("Runtime.evaluate", { expression: `make(${JSON.stringify({ name, scenes })})`, awaitPromise: true, returnByValue: true }, sessionId);
    if (exceptionDetails) problems.push(`${name}: ${exceptionDetails.exception?.description}`);
    await browser.send("Target.disposeBrowserContext", { browserContextId });
  };
  const queue = Object.entries(cuts).map(([name, cut]) => [name, [cut]]);
  if (only.length === 0) queue.unshift(["00-tout", Object.values(cuts)]);
  await Promise.all(Array.from({ length: 2 }, async () => { for (let job = queue.shift(); job; job = queue.shift()) await film(...job); }));
  writeFileSync(LIST, JSON.stringify(Object.fromEntries(Object.entries(cuts).map(([name, { title, says, length }]) => [name, { title, seconds: Math.round(length / 1000), says }])), null, 1));
} finally {
  browser.close();
  server.kill();
  table.close();
  rmSync(FRAMES, { recursive: true, force: true });
}
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
}
