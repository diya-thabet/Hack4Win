// The promise of the demo. If one of these fails, do not present.
import assert from "node:assert/strict";
import { test } from "node:test";
import { drivers } from "../src/lib/explain";
import { forecast } from "../src/lib/forecast";
import { buildTwin, dangers } from "../src/lib/twin";

const twin = buildTwin();

test("the twin alerts at hour 12, while NEWS2 is still 0", () => {
  assert.equal(twin.firstAlert, 12);
  assert.equal(twin.points[twin.firstAlert].news.total, 0);
});

test("NEWS2 asks for urgent review later, at hour 30", () => {
  assert.equal(twin.firstNews, 30);
});

test("no alert during the normal week", () => {
  assert.equal(twin.falseAlerts, 0);
});

test("the alert comes with an explanation", () => {
  assert.ok(drivers(twin.points[twin.firstAlert], twin).length >= 2);
});

test("the simulation gives the same result every time", () => {
  assert.deepEqual(buildTwin().points, twin.points);
});

test("one dangerous value alerts at once, but not when it is this patient's normal", () => {
  const attack = buildTwin({ seed: 11, complication: false, normal: { hr: 72, sbp: 118 }, attackAt: 9 });
  assert.equal(attack.firstAlert, 9);
  assert.ok(attack.danger.includes("spo2"));
  assert.deepEqual(twin.danger, [], "Hédi's alert is still a slow change");
  const vitals = { hr: 62, rr: 14, temp: 36.6, spo2: 98, sbp: 135 };
  const usual = { hr: 0, rr: 0, temp: 0, spo2: 0, sbp: 0 };
  assert.deepEqual(dangers({ ...vitals, spo2: 84 }, { ...usual, spo2: -20 }), ["spo2"]);
  assert.deepEqual(dangers({ ...vitals, hr: 39 }, { ...usual, hr: -0.5 }), [], "an athlete's slow pulse");
});

test("the prediction gives a range that holds the real hour about 3 times out of 4", () => {
  const { from, to } = forecast(twin.points, 12)!;
  assert.ok(from <= 30 && to >= 30 && to - from <= 14, `${from}-${to}`);
  assert.equal(forecast(twin.points, 31), null, "nothing left to predict");
  let inside = 0;
  let shown = 0;
  for (let i = 0; i < 60; i++) {
    const other = buildTwin({ seed: 7000 + i, complication: true });
    const guess = forecast(other.points, other.firstAlert + 4);
    if (!guess) continue;
    shown++;
    if (other.firstNews >= guess.from && other.firstNews <= guess.to) inside++;
  }
  assert.ok(shown > 50 && inside / shown > 0.65, `${inside} of ${shown}`);
});
