// What reaches the doctor when the AI answers well, badly, or not at all.
// The AI is replaced by a fake one, so each case is always the same.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { getDict, LANGS } from "../src/i18n";
import { savedAnswer } from "../src/lib/demo";
import { factsOf } from "../src/lib/facts";
import { askFanar } from "../src/lib/fanar";
import { listenTo, placeReply } from "../src/lib/listening";
import { buildTwin } from "../src/lib/twin";
import { contrast, rulesFor, savedDraft, writeAnalysis, writeDraft, writeReport } from "../src/lib/writing";

const twin = buildTwin();
const person = { name: "Hédi B.", age: 67, context: "Retour après une opération", history: "", signals: [{ key: "well", hour: 12 }, { key: "effort", hour: 11 }, { key: "fear", hour: 12 }] };
const alerting = factsOf(person, twin, 12);
const quiet = factsOf({ ...person, signals: [] }, twin, 3);

let sent: string[] = [];
const says = (reply: string | ((asked: string) => string)) => {
  sent = [];
  globalThis.fetch = async (_url, init) => {
    const { messages } = JSON.parse(String(init?.body)) as { messages: { content: string }[] };
    const asked = messages.map(({ content }) => content).join("\n");
    sent.push(asked);
    return Response.json({ choices: [{ message: { content: typeof reply === "string" ? reply : reply(asked) } }] });
  };
};

beforeEach(() => {
  process.env.DEMO_MODE = "false";
  process.env.FANAR_API_KEY = "fake";
});

const READING = "Le pouls et la température montent ensemble après une opération, alors que le patient dit aller bien [4]. Ce contraste demande un examen aujourd'hui.";
const report = (reading: string, questions: string) => `## Lecture\n${reading}\n\n## Questions\n${questions}`;

test("a good report by the AI is used, with its sources but no number on the questions", async () => {
  says(report(READING, "- Avez-vous eu des frissons ? [4]\n- La plaie est-elle rouge ?"));
  const { body, source, removed } = await writeReport(alerting, "fr");
  assert.deepEqual([source, removed], ["live", 0]);
  assert.match(body, /montent ensemble/);
  assert.match(body, /- Avez-vous eu des frissons \?\n/);
  assert.ok(sent.every((asked) => !/Hédi/.test(asked)), "the name never leaves");
});

test("an incomplete or unsafe report is replaced by the prepared one", async () => {
  const { savedReading, savedQuiet } = getDict("fr").report;
  for (const bad of [READING, report("Trop court.", "- Avez-vous froid ?"), report(READING, "- Aucune question."), report("Tout va bien. Son état est stable.", "- Avez-vous froid ?")]) {
    says(bad);
    const { source, body } = await writeReport(alerting, "fr");
    assert.equal(source, "saved", bad);
    assert.ok(body.includes(savedReading.slice(0, 40)));
  }
  says("");
  assert.ok((await writeReport(quiet, "fr")).body.includes(savedQuiet.slice(0, 40)), "no alert, no alarming text");
});

test("sentences removed by the guardrails are counted for the doctor", async () => {
  says(report(`${READING} Il faut augmenter la dose du traitement.`, "- Avez-vous eu des frissons ?"));
  const { source, removed, body } = await writeReport(alerting, "fr");
  assert.deepEqual([source, removed], ["live", 1]);
  assert.doesNotMatch(body, /augmenter la dose/);
});

test("an analysis is used only if enough of it survives the review", async () => {
  says(`1. ${READING}`);
  assert.equal((await writeAnalysis(alerting, "fr")).source, "live");
  says("Tout est normal. Rien de grave.");
  assert.equal((await writeAnalysis(alerting, "fr")).source, "saved");
  says("");
  assert.equal((await writeAnalysis(quiet, "fr")).source, "saved");
});

test("a message to the patient is used whole, or not at all", async () => {
  const good = "« Je comprends que vous ayez peur. Vos mesures ont changé, et cela peut arriver sans douleur. Pouvez-vous me dire comment vous dormez ? »";
  says(good);
  const { text, source } = await writeDraft(alerting, "fr");
  assert.equal(source, "live");
  assert.doesNotMatch(text, /[«»]/);
  assert.ok(text.endsWith(getDict("fr").draft.question) && !text.includes("dormez"), "the question is ours");
  for (const bad of ["Bonjour.", `${good} Ne vous inquiétez pas.`, `# Titre\n${good}`, `${"Je comprends votre peur, ".repeat(30)}et je vous écoute.`]) {
    says(bad);
    assert.equal((await writeDraft(alerting, "fr")).source, "saved", bad.slice(0, 40));
  }
  says(good);
  assert.equal((await writeDraft(quiet, "fr")).source, "live");
  says((asked) => (asked.includes("REFUSER") ? "REFUSER" : good));
  assert.equal((await writeDraft(alerting, "fr")).source, "saved", "the second AI refuses it");
});

test("the patient's words are compared with the body in each case", () => {
  const { silent } = getDict("fr");
  assert.equal(contrast(quiet, "fr"), silent.quiet);
  assert.equal(contrast({ ...alerting, feeling: null }, "fr"), silent.unsaid);
  assert.equal(contrast(alerting, "fr"), silent.opposite);
  assert.equal(contrast({ ...alerting, feeling: { key: "pain", hour: 12 } }, "fr"), silent.agree);
});

const talk = [
  { id: "a", from: "patient" as const, text: "Je dors mal depuis la nouvelle" },
  { id: "b", from: "doctor" as const, text: "Prenez rendez-vous lundi." },
  { id: "c", from: "patient" as const, text: "Cela coûte trop cher" },
];

test("the AI finds an emotion the word lists miss, and never hides one they saw", async () => {
  says((asked) => (asked.includes("CONVERSATION") ? "P1|fear\nCONSEIL|Prenez soin de vous." : "NON"));
  const { source, moments, advice, score } = await listenTo(talk, "fr");
  assert.equal(source, "live");
  assert.deepEqual(moments.map(({ id, emotion }) => [id, emotion]), [["a", "fear"], ["c", "cost"]]);
  assert.ok(Object.values(getDict("fr").listen.tips).includes(advice), "the advice is ours, whatever the AI adds");
  assert.equal(score.empathic, 0, "an appointment is not an answer to fear");
});

test("a reply is raised when the second question says the emotion was heard", async () => {
  says("OUI");
  const raised = await placeReply("J'ai peur", "Prenez rendez-vous lundi.");
  says("NON");
  assert.ok(raised > (await placeReply("J'ai peur", "Prenez rendez-vous lundi.")));
});

test("if the patient refuses, their messages are never sent to the AI", async () => {
  says("P1|fear");
  assert.equal((await listenTo(talk, "fr", false)).source, "saved");
  assert.equal((await listenTo([talk[1]], "fr")).source, "saved", "nothing said by the patient");
  assert.equal(sent.length, 0);
});

test("a slow, broken or empty AI gives nothing instead of an error", async () => {
  const ask = () => askFanar([{ role: "user", content: "x" }], "", 50);
  globalThis.fetch = (_url, init) => new Promise((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(new Error("too slow"))));
  assert.equal(await ask(), null);
  for (const reply of [new Response("not json"), Response.json({}), Response.json({ choices: [] }), new Response("", { status: 429 })]) {
    globalThis.fetch = async () => reply;
    assert.equal(await ask(), null);
  }
  delete process.env.FANAR_API_KEY;
  assert.equal(await ask(), null, "no key");
});

test("a prepared answer speaks about this patient, in each language", () => {
  const questions = { fr: ["ma tension ?", "et alors ?"], en: ["my oxygen?", "so?"], ar: ["نبض", "ماذا"] };
  for (const lang of LANGS) {
    const [about, general] = questions[lang];
    assert.match(savedAnswer(about, lang, alerting), /^\*\*.*\d/);
    assert.ok(savedAnswer(general, lang, alerting).includes("\n- "), "the measurements that changed");
    assert.doesNotMatch(savedAnswer(general, lang, quiet), /undefined|\{\w+\}/);
  }
});

test("the AI is told whether there is an alert, and never to reassure wrongly", () => {
  assert.match(rulesFor(alerting, "fr"), /L'alerte du jumeau numérique est établie/);
  assert.match(rulesFor(quiet, "fr"), /n'a pas donné d'alerte/);
});

test("the prepared message starts from what the patient said", () => {
  const { draft } = getDict("fr");
  assert.ok(savedDraft(alerting, "fr").startsWith(draft.helloWell));
  assert.ok(savedDraft(alerting, "fr").includes(draft.changed) && savedDraft(alerting, "fr").includes(draft.answers.fear));
  assert.ok(savedDraft(quiet, "fr").startsWith(draft.hello) && savedDraft(quiet, "fr").includes(draft.quiet));
});

test("the prepared report shows in bold what changed, and names its sources", async () => {
  says("");
  const { body } = await writeReport(alerting, "fr");
  const changed = alerting.rows.filter(({ state }) => state !== "usual").length;
  const table = body.split("\n").filter((line) => line.startsWith("|"));
  assert.equal(table.filter((line) => line.includes("**")).length, changed);
  assert.equal(body.split("- **[").length - 1, changed, "one source for each measurement that changed");
  const still = (await writeReport(quiet, "fr")).body;
  assert.ok(!still.includes(`### ${getDict("fr").report.next}`), "no urgent action without an alert");
  assert.match(still, /: -\./, "an empty history is shown as empty");
});
