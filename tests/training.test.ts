// The class training and the prevention advice.
import assert from "node:assert/strict";
import { test } from "node:test";
import { getDict, LANGS } from "../src/i18n";
import { EMPATHIC, levelOf } from "../src/lib/empathy";
import { adviceFor } from "../src/lib/prevention";
import { DEMO_PATIENTS } from "../src/lib/roster";
import { CASES, isGood, outcomeOf } from "../src/lib/training";
import { drivers } from "../src/lib/explain";
import { buildTwin } from "../src/lib/twin";

const twins = Object.fromEntries(CASES.map(({ id, scenario }) => [id, buildTwin(scenario)]));

test("the three cases teach what their text says", () => {
  const { operated, hypertensive, runner } = twins;
  assert.ok(operated.firstAlert > 0 && operated.firstAlert < operated.firstNews, "the twin sees the illness first");
  assert.ok(hypertensive.firstAlert >= 16 && hypertensive.firstAlert < 20, "the effort fools the twin");
  assert.ok(drivers(hypertensive.points.at(-1)!, hypertensive).length < 2, "back to usual after rest");
  assert.deepEqual([runner.firstAlert, runner.firstNews], [-1, -1]);
});

test("alerting every time is as wrong as never alerting", () => {
  const good = (answer: number | null) => CASES.filter(({ id, ill }) => isGood(outcomeOf(answer, ill, twins[id]))).length;
  assert.equal(good(null), 2);
  assert.equal(good(20), 1);
  assert.equal(good(1), 0);
  assert.equal(outcomeOf(null, true, twins.operated), "missed");
  assert.equal(outcomeOf(47, true, twins.operated), "late");
});

test("a reply that ignores the fear is not scored as listening", () => {
  assert.ok(levelOf("Vous devez venir demain à 8 h.") < EMPATHIC);
  for (const lang of LANGS) assert.ok(levelOf(getDict(lang).listen.phrases.understand) >= EMPATHIC, lang);
});

test("prevention advice follows the file, in the three languages", () => {
  for (const lang of LANGS) {
    const people = getDict(lang).demoPatients;
    assert.deepEqual(adviceFor(people.hedi), ["surgery", "pressure", "lungs"], lang);
    assert.deepEqual(adviceFor(people.salma), ["diabetes", "lungs", "move"], lang);
    assert.deepEqual(adviceFor(people.youssef), ["surgery", "move"], lang);
  }
  assert.equal(DEMO_PATIENTS.length, 3);
});
