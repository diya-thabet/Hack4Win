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
