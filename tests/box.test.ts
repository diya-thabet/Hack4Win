// What the small screen of the alarm box may print.
import assert from "node:assert/strict";
import { test } from "node:test";
import { getDict, LANGS } from "../src/i18n";
import { severity } from "../src/lib/alarm";
import { ascii, screenOf, trialScreen, unpairedScreen, WIDTH, type Alarm } from "../src/lib/box";
import { buildTwin } from "../src/lib/twin";

const alarm = (state: Alarm["state"], level: Alarm["level"], reason: Alarm["reason"] = null): Alarm => ({ on: true, state, level, reason, alert: `${state}-${level}`, seenAt: null });

test("every line is plain letters, 16 at most, and nothing is cut in our own words", () => {
  const keys = Object.keys(getDict("fr").vitals) as (keyof ReturnType<typeof getDict>["vitals"])[];
  const reasons: Alarm["reason"][] = ["message", ...keys.map((key) => ({ key, value: key === "temp" ? 38.5 : 118 }))];
  for (const lang of LANGS) {
    const screens = [unpairedScreen(lang), trialScreen("calm", 1, lang), screenOf([], lang)];
    for (const level of [1, 2, 3] as const)
      for (const state of ["ringing", "seen"] as const)
        for (const reason of reasons) screens.push(screenOf([{ name: "محمد الطاهر بن عبد الرحمان", alarm: alarm(state, level, reason) }, { name: "B", alarm: alarm("ringing", 1) }], lang));
    for (const { line1, line2, line3, line4 } of screens) for (const text of [line1, line2, line3, line4]) assert.match(text, new RegExp(`^[ -~]{0,${WIDTH}}$`));
    const { levels, ...words } = getDict(lang).box.lcd;
    for (const text of [...levels.map((label) => `${label} 3/3`), ...Object.values(words)]) assert.ok(ascii(text.replace("{n}", "9")).length <= WIDTH, text);
  }
  assert.equal(ascii("Hédi B."), "Hedi B.");
  assert.match(ascii("علي ب."), /^[A-Z][a-z]+ B\.$/);
});

test("the box shows who rings before who was seen, then the most serious", () => {
  const people = [{ name: "Seen", alarm: alarm("seen", 3) }, { name: "Low", alarm: alarm("ringing", 1) }, { name: "High", alarm: alarm("ringing", 2) }, { name: "Off", alarm: { ...alarm("ringing", 3), on: false } }];
  const screen = screenOf(people, "en");
  assert.deepEqual([screen.name, screen.waiting, screen.ring], ["High", 1, true]);
});

test("Hédi: level 1 when only the twin knows, higher when the hospital score agrees", () => {
  const twin = buildTwin();
  assert.equal(severity(twin, twin.firstAlert - 1, false).level, 0);
  assert.equal(severity(twin, twin.firstAlert, false).level, 1);
  assert.ok(severity(twin, twin.firstNews, false).level >= 2);
  assert.deepEqual(severity(twin, 0, true), { level: 3, reason: "message" });
});

test("the exact four lines of each screen", () => {
  const lines = ({ line1, line2, line3, line4 }: ReturnType<typeof screenOf>) => [line1, line2, line3, line4];
  const spo2 = { key: "spo2" as const, value: 84 };
  const one = [{ name: "Hédi B.", alarm: alarm("ringing", 2, spo2) }];
  const en = getDict("en").box.lcd;
  assert.deepEqual(lines(screenOf(one, "en")), ["Hedi B.", `${ascii(en.levels[1])} 2/3`, ascii(`${getDict("en").vitals.spo2.name} 84 %`), en.press]);
  assert.deepEqual(lines(screenOf([...one, { name: "B", alarm: alarm("ringing", 1) }, { name: "C", alarm: alarm("ringing", 1) }], "en"))[3], en.others.replace("{n}", "2"));
  const seen = screenOf([{ name: "Hédi B.", alarm: alarm("seen", 3, "message") }], "fr");
  const fr = getDict("fr").box.lcd;
  assert.deepEqual(lines(seen), ["Hedi B.", ascii(fr.seen.replace("{n}", "3")), ascii(fr.message), ""]);
  assert.deepEqual([seen.ring, seen.level, seen.waiting, seen.alert, seen.name, seen.reason], [false, 3, 0, "seen-3", "Hedi B.", ascii(fr.message)]);
  const calm = screenOf([{ name: "A", alarm: alarm("calm", 0) }], "ar");
  assert.deepEqual([calm.line1, calm.line2, calm.level, calm.waiting], ["MedTwin AI", ascii(fr.calm.replace("{n}", "1")), 0, 0], "French replaces Arabic letters");
  assert.equal(screenOf([], "en").line2, ascii(en.nobody));
  assert.equal(unpairedScreen("en").line1, ascii(en.unpaired1));
  assert.equal(screenOf([{ name: "A", alarm: alarm("ringing", 1, { key: "hr", value: 118 }) }], "en").line3, "Pulse 118 /min");
});

test("the invented answers used to build the box", () => {
  for (const [asked, given] of [["ringing", "ringing"], ["seen", "seen"], ["other", "calm"], ["unpaired", "unpaired"]]) assert.equal(trialScreen(asked, 1, "fr").state, given);
  assert.deepEqual([1, 2, 3, 9].map((level) => trialScreen("ringing", level, "fr").level), [1, 2, 3, 3]);
  assert.match(trialScreen("ringing", 1, "fr").line3, /84/);
});

test("the box names the measurement the hospital score worries about most", () => {
  const twin = buildTwin();
  for (let hour = twin.firstNews; hour < twin.points.length; hour++) {
    const { points, total, urgent } = twin.points[hour].news;
    const { reason, level } = severity(twin, hour, false);
    if (!urgent) continue;
    assert.ok(reason && reason !== "message");
    assert.equal(points[reason.key], Math.max(points.hr, points.rr, points.temp, points.spo2, points.sbp), `hour ${hour}`);
    assert.equal(level, total >= 7 ? 3 : 2);
  }
});
