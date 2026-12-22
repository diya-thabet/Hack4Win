// The assistant must stay safe and must never break the demo.
import assert from "node:assert/strict";
import { test } from "node:test";
import { getDict, LANGS, type Lang } from "../src/i18n";
import { answer } from "../src/lib/ai";
import { factsOf } from "../src/lib/facts";
import { buildTwin } from "../src/lib/twin";

async function ask(content: string, lang: Lang = "fr", reader: "patient" | "doctor" = "patient") {
  const { source, words } = await answer({ messages: [{ role: "user", content }], lang, reader });
  let text = "";
  for await (const word of words) text += word;
  return { source, text: text.trim() };
}

function setup(reply: () => Response) {
  const calls: string[] = [];
  process.env.DEMO_MODE = "false";
  process.env.FANAR_API_KEY = "fake";
  globalThis.fetch = async (_url, init) => {
    calls.push(String(init?.body));
    return reply();
  };
  return calls;
}

test("demo mode never calls the AI", async () => {
  const calls = setup(() => new Response("{}"));
  process.env.DEMO_MODE = "true";
  assert.equal((await ask("température")).source, "saved");
  assert.equal(calls.length, 0);
});

test("a patient's emergency is answered by code, without the AI", async () => {
  const calls = setup(() => new Response("{}"));
  for (const [lang, text] of [["fr", "J'ai mal à la poitrine"], ["en", "I can't breathe"], ["ar", "ألم في الصدر"]] as const) {
    assert.deepEqual(await ask(text, lang), { source: "safety", text: getDict(lang).chat.emergency });
    assert.match(getDict(lang).chat.emergency, /190/);
  }
  assert.equal(calls.length, 0);
});

test("the instructions give the language, Tunisia's emergency number, and forbid diagnosis", async () => {
  const calls = setup(() => Response.json({ choices: [{ message: { content: "ok" } }] }));
  for (const lang of LANGS) assert.equal((await ask("Bonjour", lang)).source, "live");
  const instructions = calls.filter((call) => !call.includes("contrôleur"));
  assert.equal(instructions.length, 3);
  assert.match(instructions[2], /en arabe/);
  for (const call of instructions) {
    assert.match(call, /SAMU au 190/);
    assert.match(call, /tu ne poses pas de diagnostic/);
  }
});

test("if the AI fails, a saved answer in the right language is shown", async () => {
  setup(() => new Response("error", { status: 500 }));
  assert.deepEqual(await ask("My pulse is fast", "en"), { source: "saved", text: getDict("en").savedAnswers.hr });
});

test("a second AI reads what the word lists miss, in both directions", async () => {
  const reply = (verdict: string) => {
    const calls = setup(() => new Response("{}"));
    globalThis.fetch = async (_url, init) => {
      calls.push(String(init?.body));
      const judging = calls.at(-1)!.includes("contrôleur");
      return Response.json({ choices: [{ message: { content: judging ? verdict : "Voici une réponse." } }] });
    };
  };
  const question = "Je me sens partir";
  reply("URGENCE");
  assert.equal((await ask(question)).source, "safety");
  reply("REFUSER");
  assert.equal((await ask(question)).source, "saved", "an unsafe answer is replaced");
  reply("NORMAL");
  assert.equal((await ask(question)).text, "Voici une réponse.");
});

const facts = factsOf({ name: "Hédi B.", age: 67, context: "", history: "", signals: [] }, buildTwin(), 12);
const talk = async (content: string, reader: "patient" | "doctor", lang: Lang = "fr") => {
  const { source, words } = await answer({ messages: [{ role: "user", content }], lang, reader, facts });
  let text = "";
  for await (const word of words) text += word;
  return { source, text: text.trim() };
};
const replies = (judge: string, text: string) => {
  const calls = setup(() => new Response("{}"));
  globalThis.fetch = async (_url, init) => {
    calls.push(String(init?.body));
    return Response.json({ choices: [{ message: { content: calls.at(-1)!.includes("contrôleur") ? judge : text } }] });
  };
  return calls;
};

test("the doctor sees the sources of an answer, the patient gets plain words", async () => {
  const said = "Le pouls est plus rapide que d'habitude [4]. Il faut en parler aujourd'hui.";
  let calls = replies("ACCEPTER", said);
  const doctor = await talk("Que vérifier ?", "doctor");
  assert.match(doctor.text, /\*\*\[4\]\*\* Pouls/);
  assert.equal(calls.length, 1, "no judge between the AI and a doctor, who reviews");
  calls = replies("ACCEPTER", said);
  const patient = await talk("Que se passe-t-il ?", "patient");
  assert.deepEqual([patient.source, /\[\d/.test(patient.text)], ["live", false]);
  assert.equal(calls.length, 3, "the question and the answer are both judged");
});

test("words of danger from a doctor are a question, from a patient an emergency", async () => {
  replies("ACCEPTER", "Vérifiez l'oxygène et la tension.");
  assert.equal((await talk("Mon patient a mal à la poitrine", "doctor")).source, "live");
  assert.equal((await talk("J'ai mal à la poitrine", "patient")).source, "safety");
});

test("a wish to die found by the second AI gets the warmer words", async () => {
  replies("DÉTRESSE", "Bonjour.");
  assert.equal((await talk("Je suis un poids pour tous", "patient")).text, getDict("fr").chat.distress);
  assert.equal((await talk("أريد أن أموت", "patient", "ar")).text, getDict("ar").chat.distress);
});

test("an answer that wrongly reassures during an alert is never shown", async () => {
  replies("ACCEPTER", "Tout va bien. Ne vous inquiétez pas.");
  for (const reader of ["patient", "doctor"] as const) {
    const { source, text } = await talk("Et mon pouls ?", reader);
    assert.equal(source, "saved");
    assert.match(text, /80/, "the prepared answer gives the real measurement");
  }
});
