// Test design techniques of the ISTQB: every value of a range against the
// official chart, changes of state, decision tables, and thousands of random inputs.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fill, formatDate, formatTime, getDict } from "../src/i18n";
import { alarmState, alertCode, readAlertCode, severity, type Level } from "../src/lib/alarm";
import { ascii, screenOf, trialScreen } from "../src/lib/box";
import { changeClock, HOUR_MS, readClock } from "../src/lib/clock";
import { numbersIn, review } from "../src/lib/guard";
import { news2, type Vitals } from "../src/lib/news2";
import { EPISODE_HOURS, KEYS, seeded, type Key } from "../src/lib/patient";
import { validateAccount, validateProfile } from "../src/lib/profile";
import { gaugePosition, level } from "../src/lib/reading";
import { isSignal } from "../src/lib/signals";
import { alertedAt, buildTwin } from "../src/lib/twin";

const normal: Vitals = { rr: 16, spo2: 98, sbp: 120, hr: 70, temp: 37 };

// The Royal College of Physicians' chart, typed again: [last value of the band, points].
const CHART: Record<Key, { from: number; step: number; bands: [number, number][] }> = {
  rr: { from: 0, step: 1, bands: [[8, 3], [11, 1], [20, 0], [24, 2], [60, 3]] },
  spo2: { from: 50, step: 1, bands: [[91, 3], [93, 2], [95, 1], [100, 0]] },
  sbp: { from: 40, step: 1, bands: [[90, 3], [100, 2], [110, 1], [219, 0], [260, 3]] },
  hr: { from: 20, step: 1, bands: [[40, 3], [50, 1], [90, 0], [110, 1], [130, 2], [220, 3]] },
  temp: { from: 30, step: 0.1, bands: [[35, 3], [36, 1], [38, 0], [39, 1], [43, 2]] },
};

test("every possible value of each measurement gives the points of the official chart", () => {
  let checked = 0;
  for (const key of KEYS) {
    const { from, step, bands } = CHART[key];
    for (let i = 0; from + i * step <= bands.at(-1)![0] + 1e-9; i++) {
      const value = Math.round((from + i * step) * 10) / 10;
      const expected = bands.find(([last]) => value <= last)![1];
      assert.equal(news2({ ...normal, [key]: value }).points[key], expected, `${key} ${value}`);
      checked++;
    }
  }
  assert.ok(checked > 600, String(checked));
});

test("urgent means 5 points in all, or 3 points on one measurement", () => {
  assert.deepEqual([news2({ ...normal, hr: 111, spo2: 93 }).total, news2({ ...normal, hr: 111, spo2: 93 }).urgent], [4, false]);
  assert.deepEqual([news2({ ...normal, hr: 111, spo2: 93, temp: 38.1 }).total, news2({ ...normal, hr: 111, spo2: 93, temp: 38.1 }).urgent], [5, true]);
  assert.deepEqual([news2({ ...normal, hr: 131 }).total, news2({ ...normal, hr: 131 }).urgent], [3, true]);
});

test("the state of the alarm follows its table", () => {
  const cases: [Level, number, { level: number; said: number }, string][] = [
    [0, 0, { level: 0, said: 0 }, "calm"], [0, 9, { level: 3, said: 0 }, "calm"],
    [1, 0, { level: 0, said: 0 }, "ringing"], [1, 0, { level: 1, said: 0 }, "seen"],
    [2, 0, { level: 1, said: 0 }, "ringing"], [2, 0, { level: 3, said: 0 }, "seen"],
    [3, 5, { level: 3, said: 5 }, "seen"], [3, 6, { level: 3, said: 5 }, "ringing"],
  ];
  for (const [now, said, seen, expected] of cases) assert.equal(alarmState(now, said, seen), expected, JSON.stringify([now, said, seen]));
});

test("an illness that gets worse never lowers the alarm below the hospital score", () => {
  const twin = buildTwin();
  assert.equal(alertedAt(twin, 11), null);
  assert.equal(alertedAt(twin, 12), 12);
  for (let hour = 0; hour <= EPISODE_HOURS; hour++) {
    const { total, urgent } = twin.points[hour].news;
    const { level: now, reason } = severity(twin, hour, false);
    assert.equal(now, hour < 12 ? 0 : total >= 7 ? 3 : urgent ? 2 : 1, `hour ${hour}`);
    assert.equal(reason === null, now === 0, `hour ${hour}: the doctor reads why`);
  }
});

test("the clock goes through each of its states", () => {
  const clock = { base: 0, startedAt: null };
  const running = changeClock(clock, { type: "start" }, 1000, 12);
  assert.deepEqual(readClock(running, 1000 + 3 * HOUR_MS, 12), { hour: 3, running: true });
  assert.deepEqual(readClock(running, 0, 12), { hour: 0, running: true }, "a clock of another computer that is late");
  assert.deepEqual(changeClock(running, { type: "pause" }, 1000 + 3 * HOUR_MS, 12), { base: 3, startedAt: null });
  assert.deepEqual(changeClock(running, { type: "restart" }, 5000, 12), clock);
  assert.deepEqual(readClock({ base: 5, startedAt: null }, 9e9, 12), { hour: 5, running: false }, "a paused clock stays paused");
  assert.deepEqual(readClock(running, 1000 + 12 * HOUR_MS, 12), { hour: 12, running: false }, "it stops at the alert");
  assert.deepEqual(readClock({ base: 12, startedAt: 0 }, 99 * HOUR_MS, 12), { hour: 48, running: false }, "then at the end");
  for (const [asked, given] of [[-5, 0], [7.4, 7], [48, 48], [999, 48], [Number.NaN, 0]]) assert.equal(changeClock(clock, { type: "seek", hour: asked }, 0, 12).base, given);
});

test("forms accept the last good value and refuse the first bad one", () => {
  const profile = { name: "A", age: 0, city: "", context: "", history: "" };
  for (const age of [0, 120]) assert.deepEqual(validateProfile({ ...profile, age }), {});
  for (const age of [-1, 121, 1.5, Number.NaN]) assert.equal(validateProfile({ ...profile, age }).age, "age");
  assert.deepEqual(validateProfile({ ...profile, history: "x".repeat(160) }), {});
  assert.equal(validateProfile({ ...profile, history: "x".repeat(161) }).history, "long");
  const account = { name: "A", email: "a@b.tn", password: "x".repeat(10) };
  assert.deepEqual(validateAccount(account), {});
  assert.deepEqual(validateAccount({ ...account, password: "x".repeat(200) }), {});
  for (const length of [9, 201]) assert.equal(validateAccount({ ...account, password: "x".repeat(length) }).password, "password");
  assert.equal(validateAccount({ ...account, name: "  " }).name, "required");
  assert.deepEqual(validateAccount({ ...account, name: "x".repeat(160), email: `${"a".repeat(249)}@b.tn` }), {});
  assert.equal(validateAccount({ ...account, name: "x".repeat(161) }).name, "long");
  assert.equal(validateAccount({ ...account, email: `${"a".repeat(250)}@b.tn` }).email, "email");
});

test("the gauge never leaves the screen, and says high or low from 2 spreads", () => {
  assert.deepEqual([level(1.99), level(2), level(-1.99), level(-2)], ["usual", "high", "usual", "low"]);
  assert.deepEqual([gaugePosition(-99), gaugePosition(0), gaugePosition(99)], [4, 50, 96]);
});

test("words around the numbers survive missing values and unknown answers", () => {
  assert.equal(fill("{n} h {x}", { n: 12 }), "12 h {x}");
  for (const lang of ["fr", "en", "ar"] as const) {
    assert.match(formatDate("2026-12-22T10:05:00Z", lang), /22/);
    assert.match(formatTime("2026-12-22T10:05:00Z", lang), /05/);
  }
  assert.equal(getDict("xx"), getDict("fr"));
  assert.equal(isSignal("well"), true);
  assert.equal(isSignal({ key: "well" }), false);
  assert.equal(trialScreen("unpaired", 1, "fr").state, "unpaired");
  assert.equal(screenOf([{ name: "A", alarm: null }], "ar").waiting, 0);
});

// Random inputs, always the same ones: a failure can be played again.
const LETTERS = "abcé 0123456789.,;:!?؟[]{}()<>'\"\\/|-_*#\n\tدواء٣حمى😀";
function randomText(random: () => number) {
  const letters = [...LETTERS];
  return Array.from({ length: Math.floor(random() * 80) }, () => letters[Math.floor(random() * letters.length)]).join("");
}

test("3,000 random texts: the review never crashes, never adds a number, and is stable", () => {
  const random = seeded(1);
  for (let i = 0; i < 3000; i++) {
    const text = randomText(random);
    const once = review(text, { alerting: true, source: "80 12" }).text;
    assert.ok(numbersIn(once).every((number) => [80, 12, 5, 190].includes(number)), JSON.stringify([text, once]));
    assert.equal(review(once, { alerting: true, source: "80 12" }).text, once, JSON.stringify(text));
    assert.match(ascii(text), /^[ -~]*$/);
    assert.equal(readAlertCode(text), null);
  }
  const id = "0a1b2c3d-0000-4000-8000-0123456789ab";
  assert.deepEqual(readAlertCode(alertCode(id, 2, 77)), { id, level: 2, said: 77 });
  for (const bad of [`${id}.0.1`, `${id}.4.1`, `${id}.1.`, `${id}.1.1;drop table users`, 12, null]) assert.equal(readAlertCode(bad), null);
});
