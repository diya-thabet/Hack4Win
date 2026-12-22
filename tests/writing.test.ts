// What the AI may read, and what is removed from what it writes.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LANGS } from "../src/i18n";
import { factsOf, factsText } from "../src/lib/facts";
import { review } from "../src/lib/guard";
import { buildTwin } from "../src/lib/twin";
import { DRAFT_LENGTH, savedDraft, writeDraft, writeReport } from "../src/lib/writing";
import { BARRIERS } from "../src/lib/signals";

const twin = buildTwin();
const person = { name: "Hédi B.", age: 67, context: "Hédi rentre d'une opération", history: "", signals: [{ key: "fear", hour: 12 }, { key: "well", hour: 12 }, { key: "pain", hour: 30 }] };
const at = (hour: number) => factsOf(person, twin, hour, { messages: [{ id: "1", from: "patient", text: "C'est hédi, je suis fatigué" }], decisions: [{ hour: 20, text: "Voir Hédi" }] });

test("the AI receives no name and nothing from the future", () => {
  for (const lang of LANGS) assert.doesNotMatch(factsText(at(12), lang), /hédi/i);
  assert.equal(at(5).alertAt, null);
  assert.equal(at(5).feeling, null);
  assert.equal(at(12).alertAt, 12);
  assert.equal(at(12).newsAt, null, "the hospital score only reacts at hour 30");
  assert.equal(at(12).feeling?.key, "well");
  assert.equal(at(30).newsAt, 30);
});

test("sentences that invent, reassure or treat are removed", () => {
  const check = { alerting: true, source: factsText(at(12), "fr") };
  const bad = [
    "Son pouls est à 95.", "Il présente une légère fièvre.", "Ses valeurs restent dans les limites normales.", "Il n'y a pas d'urgence médicale.",
    "Il faut ajuster son traitement antihypertenseur.", "The dose should be reduced: reduce the medication.", "His condition is stable.", "يجب تعديل العلاج.",
  ];
  for (const sentence of bad) assert.deepEqual(review(sentence, check), { text: "", removed: 1 }, sentence);
  assert.equal(review("Une légère hausse du pouls.", check).text, "Une hausse du pouls.");
  assert.equal(review("Il est normal d'avoir peur. It is normal to be afraid.", check).removed, 0, "empathy is not reassurance");
  const good = "- Son pouls est à 80, d'habitude 62.\n- Avez-vous eu des frissons ?";
  assert.deepEqual(review(good, check), { text: good, removed: 0 });
});

test("without the AI, reports and messages are still complete in each language", async () => {
  process.env.DEMO_MODE = "true";
  for (const lang of LANGS) {
    const report = await writeReport(at(12), lang);
    assert.equal(report.source, "saved");
    assert.match(report.body, /\*\*80 /);
    assert.doesNotMatch(report.body, /\{\w+\}|undefined/);
    for (const key of BARRIERS) assert.ok(savedDraft({ ...at(12), barrier: { key, hour: 12 } }, lang).length <= DRAFT_LENGTH);
    assert.equal((await writeDraft(at(12), lang)).source, "saved");
  }
});
