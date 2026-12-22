// The promise of the demo, checked on patients nobody looked at. Simulated data.
import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate } from "../src/lib/evaluate";
import { buildTwin } from "../src/lib/twin";

test("300 other patients who stay well: no false alert", () => {
  let alerts = 0;
  for (let seed = 0; seed < 300; seed++) if (buildTwin({ seed, complication: false }).firstAlert >= 0) alerts++;
  assert.equal(alerts, 0);
});

test("300 other patients with the complication: the twin is never later than the hospital score", () => {
  for (let seed = 0; seed < 300; seed++) {
    const { firstAlert, firstNews } = buildTwin({ seed, complication: true });
    assert.ok(firstAlert >= 0 && firstAlert <= firstNews, `seed ${seed}: ${firstAlert} and ${firstNews}`);
  }
});

test("on patients made by another program, the twin warns before the hospital score", () => {
  const ill = evaluate("ill", 60, 9000);
  assert.ok(ill.twin.percent >= 95 && ill.twin.hour! < ill.news.hour!, JSON.stringify(ill));
  const { twin, rule } = evaluate("stable", 60, 9000);
  assert.ok(twin.percent <= rule.percent && twin.percent <= 10, JSON.stringify({ twin, rule }));
  assert.equal(twin.hour, null, "no hour for people who stay well");
});
