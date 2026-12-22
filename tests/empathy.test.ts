// The empathy score must be calculated by code from what was really written.
import assert from "node:assert/strict";
import { test } from "node:test";
import { getDict, LANGS } from "../src/i18n";
import { emotionIn, levelOf, momentsOf, replyTo, scoreOf, SKILLS, skillsIn, waitingEmotion } from "../src/lib/empathy";
import { contextOf, factsOf, withSources } from "../src/lib/facts";
import { listenTo, readEmotions } from "../src/lib/listening";
import { review } from "../src/lib/guard";
import { buildTwin } from "../src/lib/twin";
import { writeAnalysis } from "../src/lib/writing";

const talk = [
  { id: "a", from: "patient" as const, text: "J'ai peur de ce qu'on va trouver" },
  { id: "b", from: "doctor" as const, text: "Je comprends, c'est normal. Nous allons regarder cela ensemble." },
  { id: "c", from: "patient" as const, text: "Et je me sens seul le soir" },
  { id: "d", from: "doctor" as const, text: "Prenez votre température." },
  { id: "e", from: "patient" as const, text: "Cela coûte trop cher" },
];

test("emotions are found in each language, and each button is understood", () => {
  for (const lang of LANGS) {
    const { barriers } = getDict(lang).patient;
    assert.deepEqual([barriers.fear, barriers.cost, barriers.bother, barriers.noPain].map(emotionIn), ["fear", "cost", "burden", null], lang);
    const { phrases } = getDict(lang).listen;
    for (const skill of SKILLS) assert.ok(skillsIn(phrases[skill]).includes(skill), `${lang} ${skill}`);
    assert.ok(levelOf(phrases.understand) > levelOf("ok"));
  }
  assert.equal(emotionIn("Je vais bien"), null);
  assert.equal(emotionIn("nkhaf barcha"), "fear");
  assert.equal(emotionIn("أنا مكتئب"), "sadness");
});

test("the score counts answered emotions only", () => {
  const moments = momentsOf(talk);
  assert.deepEqual(moments.map(({ emotion, level }) => [emotion, level]), [["fear", 5], ["sadness", 1], ["cost", null]]);
  assert.deepEqual(scoreOf(moments), { answered: 2, waiting: 1, empathic: 1, mean: 3 });
  assert.equal(waitingEmotion(talk)?.id, "e");
  assert.equal(scoreOf([]).mean, null, "no conversation, no score");
});

test("the AI cannot invent a message, or an emotion", () => {
  const reply = "P1|fear\nP2|fear\nP3|jealousy\nP5|cost\nP99|fear";
  assert.deepEqual(readEmotions(reply, talk).map(({ id, level }) => [id, level]), [["a", 5], ["e", null]]);
});

const twin = buildTwin();
const person = { name: "Hédi B.", age: 67, context: "Retour après une opération", history: "Hypertension traitée" };
const signals = [{ key: "mood4", hour: 12 }, { key: "effort", hour: 12 }, { key: "fear", hour: 12 }, { key: "well", hour: 12 }];
const facts = factsOf({ ...person, signals }, twin, 12, { messages: talk, decisions: [{ hour: 12, text: "Appeler Hédi" }, { hour: 30, text: "Plus tard" }] });

test("facts are numbered, linked by code, and complete in each language", () => {
  for (const lang of LANGS) {
    const { factors, links } = contextOf(facts, lang);
    assert.deepEqual(factors.map(({ id }) => id), factors.map((_, i) => i + 1));
    assert.equal(links.length, 7, lang);
    for (const { from } of links) assert.ok(from.length > 0 && from.every((id) => factors.some((factor) => factor.id === id)));
    assert.doesNotMatch(JSON.stringify([factors, links]), /\{\w+\}|Hédi|Plus tard/);
  }
  const quiet = contextOf(factsOf({ ...person, signals: [] }, twin, 3), "fr");
  assert.deepEqual(quiet.links, []);
});

test("a source that does not exist is removed, the others are listed", () => {
  const text = withSources("Le pouls monte ([4, 9]). Il dort mal [77].", facts, "fr");
  assert.match(text, /Le pouls monte \[4\] \[9\]\. Il dort mal\./);
  assert.match(text, /- \*\*\[4\]\*\* Pouls : 80/);
  assert.match(withSources("Tout change.", facts, "fr"), /Aucun fait du dossier/);
  assert.equal(review("Le pouls est à 80 [4].", { alerting: true, source: "80" }).removed, 0, "a source number is not a measurement");
});

test("without the AI, listening and analysis still work", async () => {
  process.env.DEMO_MODE = "true";
  for (const lang of LANGS) {
    const { source, moments, advice } = await listenTo(talk, lang);
    assert.deepEqual([source, moments.length], ["saved", 3]);
    assert.ok(advice.length > 20);
    assert.match((await writeAnalysis(facts, lang)).body, /\[\d+\]/);
  }
});

test("each step of the ECCS scale, from the words alone", () => {
  const steps: [string, number][] = [
    ["Prenez votre température.", 1], ["Depuis quand ?", 2], ["Je suis désolé.", 3], ["Nous sommes là.", 3],
    ["Je suis désolé. Depuis quand ?", 4], ["Je comprends.", 5],
  ];
  for (const [reply, level] of steps) assert.equal(levelOf(reply), level, reply);
  const answered = (level: number) => ({ id: "x", emotion: "fear" as const, quote: "", reply: "", level });
  assert.equal(scoreOf([answered(2), answered(3), answered(4)]).empathic, 2);
});

test("a reply is what the doctor wrote before the patient wrote again", () => {
  const say = (from: "doctor" | "patient", text: string) => ({ id: text, from, text });
  const said = [say("doctor", "avant"), say("patient", "J'ai peur"), say("doctor", "un"), say("doctor", "deux"), say("patient", "merci"), say("doctor", "trois")];
  assert.equal(replyTo(said, 1), "un deux");
  assert.equal(replyTo(said, 4), "trois");
  assert.equal(replyTo(said, 5), null);
});
