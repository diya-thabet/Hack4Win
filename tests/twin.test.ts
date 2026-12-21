// The promise of the demo. If one of these fails, do not present.
import assert from "node:assert/strict";
import { test } from "node:test";
import { drivers } from "../src/lib/explain";
import { buildTwin } from "../src/lib/twin";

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
