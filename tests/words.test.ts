import assert from "node:assert/strict";
import { test } from "node:test";
import { changeClock, HOUR_MS, readClock } from "../src/lib/clock";
import { savedAnswer } from "../src/lib/demo";
import { isDistress, isEmergency } from "../src/lib/emergency";
import { validateAccount, validateProfile } from "../src/lib/profile";
import { tapPulse } from "../src/lib/tap";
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
    "douleur thoracique", "je respire mal", "respiration difficile", "je suis essoufflé", "crise cardiaque", "infarctus", "je manque d'air",
    "shortness of breath", "I'm short of breath", "I can't catch my breath", "breathing is difficult", "I passed out",
    "ذبحة صدرية", "نوبة قلبية", "ضيق تنفس", "لا أستطيع التنفس",
    "I have chest pain", "my chest hurts", "I can't breathe", "I have trouble breathing", "I feel confused",
    "لديّ ألم في الصدر", "أتنفّس بصعوبة", "عندي ضيق في التنفس", "أشعر بوجع في القلب",
  ];
  assert.deepEqual(danger.filter((text) => !isEmergency(text)), []);
});

test("ordinary questions reach the assistant, including every suggestion", () => {
  const calm = ["Pourquoi mon pouls monte ?", "What is a normal temperature?", "ما هو النبض الطبيعي؟", "Quel est le rythme normal du cœur ?", "Combien de fois respire-t-on par minute ?", "How does breathing work?", "What is a cardiac rhythm?", "J'ai mal au genou"];
  for (const lang of LANGS) calm.push(...getDict(lang).chat.patientIdeas, ...getDict(lang).chat.doctorIdeas, ...getDict(lang).chat.fileIdeas, ...Object.values(getDict(lang).patient.barriers));
  for (const text of calm) assert.ok(!isEmergency(text), text);
});

test("saved answers match the question in each language", () => {
  assert.equal(savedAnswer("Pourquoi surveiller ma température ?", "fr"), getDict("fr").savedAnswers.temp);
  assert.equal(savedAnswer("My pulse is fast", "en"), getDict("en").savedAnswers.hr);
  assert.equal(savedAnswer("ماذا يعني الأكسجين في الدم؟", "ar"), getDict("ar").savedAnswers.spo2);
  assert.equal(savedAnswer("hello", "en"), getDict("en").savedAnswers.other);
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

test("a wish to die is recognised, and gets warmer words than a chest pain", () => {
  const distress = ["je veux mourir", "J'ai envie d'en finir", "I want to kill myself", "أريد أن أموت", "n7eb nmout"];
  assert.deepEqual(distress.filter((text) => !isDistress(text) || !isEmergency(text)), []);
  assert.ok(!isDistress("J'ai mal à la poitrine"));
  for (const lang of LANGS) assert.match(getDict(lang).chat.distress, /190/);
});

test("a pulse is read from taps, even with one touch missed", () => {
  const tapped = (times: number[]) => tapPulse.read(times.reduce<number[]>(tapPulse.add, []));
  assert.equal(tapped([0, 800, 1600, 2400]), null, "four touches are not enough");
  assert.equal(tapped([0, 800, 1600, 2400, 3200]), 75);
  assert.equal(tapped([0, 800, 1600, 3200, 4000, 4800]), 75);
  assert.equal(tapped([0, 800, 9000, 9800]), null, "a long pause starts again");
  assert.equal(tapped([0, 90, 180, 270, 360]), null, "no heart is that fast");
});
