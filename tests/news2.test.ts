// NEWS2 limits, checked against the RCP chart (docs/NEWS2.md).
import assert from "node:assert/strict";
import { test } from "node:test";
import { news2, type Vitals } from "../src/lib/news2";

const normal: Vitals = { rr: 16, spo2: 98, sbp: 120, hr: 70, temp: 37 };
type Measure = "rr" | "spo2" | "sbp" | "hr" | "temp";
const points = (key: Measure, value: number) => news2({ ...normal, [key]: value }).points[key];

test("a normal reading scores 0", () => {
  assert.equal(news2(normal).total, 0);
});

test("limits of each measurement match the chart", () => {
  const cases: [Measure, [number, number][]][] = [
    ["rr", [[8, 3], [9, 1], [12, 0], [20, 0], [21, 2], [25, 3]]],
    ["spo2", [[91, 3], [92, 2], [94, 1], [96, 0]]],
    ["sbp", [[90, 3], [91, 2], [101, 1], [111, 0], [219, 0], [220, 3]]],
    ["hr", [[40, 3], [41, 1], [51, 0], [91, 1], [111, 2], [131, 3]]],
    ["temp", [[35, 3], [35.1, 1], [36.1, 0], [38, 0], [38.1, 1], [39.1, 2]]],
  ];
  for (const [key, values] of cases)
    for (const [value, expected] of values) assert.equal(points(key, value), expected, `${key} ${value}`);
});

test("oxygen, confusion and the single-value rule", () => {
  assert.equal(news2({ ...normal, onOxygen: true }).total, 2);
  assert.equal(news2({ ...normal, confused: true }).urgent, true);
});
