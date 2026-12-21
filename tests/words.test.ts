import assert from "node:assert/strict";
import { test } from "node:test";
import { changeClock, HOUR_MS, readClock } from "../src/lib/clock";
import { savedAnswer } from "../src/lib/demo";
import { isEmergency } from "../src/lib/emergency";
import { validateAccount, validateProfile } from "../src/lib/profile";
import { fill, getDict, LANGS } from "../src/i18n";

test("the clock stops at the alert, then goes to the end", () => {
  const started = changeClock({ base: 0, startedAt: null }, { type: "start" }, 0, 12);
  assert.deepEqual(readClock(started, 5 * HOUR_MS, 12), { hour: 5, running: true });
  assert.deepEqual(readClock(started, 999 * HOUR_MS, 12), { hour: 12, running: false });
  const resumed = changeClock(started, { type: "start" }, 999 * HOUR_MS, 12);
  assert.deepEqual(readClock(resumed, 1999 * HOUR_MS, 12), { hour: 48, running: false });
  assert.deepEqual(changeClock(resumed, { type: "seek", hour: 300 }, 0, 12), { base: 48, startedAt: null });
  assert.equal(readClock(started, 999 * HOUR_MS, -1).hour, 48, "no alert: no stop");
});

test("words of danger are found in the three languages", () => {
  const danger = [
    "J'ai une douleur dans la poitrine", "j'ai mal à la poitrine", "Je n'arrive pas à respirer", "J'ai du mal à respirer", "je me suis évanoui",
    "I have chest pain", "my chest hurts", "I can't breathe", "I have trouble breathing", "I feel confused",
    "لديّ ألم في الصدر", "أتنفّس بصعوبة", "عندي ضيق في التنفس", "أشعر بوجع في القلب",
  ];
  for (const text of danger) assert.ok(isEmergency(text), text);
});

test("ordinary questions reach the assistant, including every suggestion", () => {
  const calm = ["Pourquoi mon pouls monte ?", "What is a normal temperature?", "ما هو النبض الطبيعي؟", "Quel est le rythme normal du cœur ?"];
  for (const lang of LANGS) calm.push(...getDict(lang).chat.patientIdeas, ...getDict(lang).chat.doctorIdeas);
  for (const text of calm) assert.ok(!isEmergency(text), text);
});

test("saved answers match the question in each language", () => {
  assert.equal(savedAnswer("Pourquoi surveiller ma température ?", getDict("fr")), getDict("fr").savedAnswers.temp);
  assert.equal(savedAnswer("My pulse is fast", getDict("en")), getDict("en").savedAnswers.hr);
  assert.equal(savedAnswer("ماذا يعني الأكسجين في الدم؟", getDict("ar")), getDict("ar").savedAnswers.spo2);
  assert.equal(savedAnswer("hello", getDict("en")), getDict("en").savedAnswers.other);
});

test("translations keep every {value} of the French text", () => {
  const holes = (value: unknown): unknown =>
    typeof value === "string" ? (value.match(/\{\w+\}/g) ?? []).sort()
      : Object.fromEntries(Object.entries(value as object).map(([key, child]) => [key, holes(child)]));
  for (const lang of LANGS) assert.deepEqual(holes(getDict(lang)), holes(getDict("fr")), lang);
  assert.equal(fill("{n} h", { n: 12 }), "12 h");
});

test("forms refuse bad input", () => {
  assert.deepEqual(validateAccount({ name: "", email: "x", password: "short" }), { name: "required", email: "email", password: "password" });
  assert.deepEqual(validateAccount({ name: "A", email: "a@b.tn", password: "long enough" }), {});
  assert.equal(validateProfile({ name: "A", age: 130, city: "", context: "", history: "" }).age, "age");
});
