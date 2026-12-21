// The patient list, the profile form and the request limit.
import assert from "node:assert/strict";
import { test } from "node:test";
import { validateProfile } from "../src/lib/profile";
import { createLimiter } from "../src/lib/rate-limit";
import { PATIENTS, sortByRisk } from "../src/lib/roster";
import { alertedAt, buildTwin } from "../src/lib/twin";

test("only the patient with a complication raises an alert", () => {
  for (const patient of PATIENTS) {
    const alerted = buildTwin(patient.scenario).firstAlert >= 0;
    assert.equal(alerted, patient.scenario.complication, patient.name);
  }
});

test("the alert shows only once its hour is reached", () => {
  const twin = buildTwin(PATIENTS[0].scenario);
  assert.deepEqual([alertedAt(twin, 11), alertedAt(twin, 12), alertedAt(twin, 40)], [null, 12, 12]);
});

test("a slow resting pulse is normal for the athlete", () => {
  const athlete = buildTwin(PATIENTS[2].scenario);
  assert.ok(athlete.stats.hr.mean < 52);
  assert.equal(athlete.falseAlerts, 0);
});

test("patients needing attention come first", () => {
  const rows = [
    { id: "calm", alerting: false, unusual: false },
    { id: "odd", alerting: false, unusual: true },
    { id: "alert", alerting: true, unusual: true },
  ];
  assert.deepEqual(sortByRisk(rows).map((r) => r.id), ["alert", "odd", "calm"]);
});

test("the profile form needs a name and a believable age", () => {
  const good = { name: "A", age: 40, city: "", context: "", history: "" };
  assert.deepEqual(validateProfile(good), {});
  assert.deepEqual(Object.keys(validateProfile({ ...good, name: " ", age: 130 })), ["name", "age"]);
  assert.ok(validateProfile({ ...good, history: "x".repeat(161) }).history);
});

test("the request limit is per visitor and resets after the window", () => {
  let time = 0;
  const allow = createLimiter(2, 1000, () => time);
  assert.deepEqual([allow("a"), allow("a"), allow("a"), allow("b")], [true, true, false, true]);
  time = 1001;
  assert.equal(allow("a"), true);
});
