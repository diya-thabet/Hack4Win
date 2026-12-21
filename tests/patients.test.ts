// The patient list, the profile form and the request limit.
import assert from "node:assert/strict";
import { test } from "node:test";
import { validateProfile } from "../src/lib/profile";
import { DEMO_PATIENTS, sortByRisk } from "../src/lib/roster";
import { alertedAt, buildTwin } from "../src/lib/twin";

test("only the patient with a complication raises an alert", () => {
  for (const patient of DEMO_PATIENTS) {
    const alerted = buildTwin(patient.scenario).firstAlert >= 0;
    assert.equal(alerted, patient.scenario.complication, patient.id);
  }
});

test("the alert shows only once its hour is reached", () => {
  const twin = buildTwin(DEMO_PATIENTS[0].scenario);
  assert.deepEqual([alertedAt(twin, 11), alertedAt(twin, 12), alertedAt(twin, 40)], [null, 12, 12]);
});

test("a slow resting pulse is normal for the athlete", () => {
  const athlete = buildTwin(DEMO_PATIENTS[2].scenario);
  assert.ok(athlete.stats.hr.mean < 52);
  assert.equal(athlete.falseAlerts, 0);
});

test("patients needing attention come first", () => {
  const rows = [
    { id: "calm", alerting: false, unread: 0 },
    { id: "wrote", alerting: false, unread: 2 },
    { id: "alert", alerting: true, unread: 0 },
  ];
  assert.deepEqual(sortByRisk(rows).map((r) => r.id), ["alert", "wrote", "calm"]);
});

test("the profile form needs a name and a believable age", () => {
  const good = { name: "A", age: 40, city: "", context: "", history: "" };
  assert.deepEqual(validateProfile(good), {});
  assert.deepEqual(Object.keys(validateProfile({ ...good, name: " ", age: 130 })), ["name", "age"]);
  assert.ok(validateProfile({ ...good, history: "x".repeat(161) }).history);
});
