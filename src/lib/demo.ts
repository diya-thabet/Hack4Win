// Chooses a saved answer when demo mode is on, there is no key, or the AI fails.
import { getDict, type Dict, type Lang } from "../i18n";
import { plain } from "./emergency";
import { rowText, saidText, situation, type Facts } from "./facts";

const WORDS: [keyof Dict["savedAnswers"], RegExp][] = [
  ["temp", /temper|fievre|fever|حراره|حمي|حمى/],
  ["sbp", /tension|pression|pressure|ضغط/],
  ["spo2", /oxyg|spo|respir|breath|اكسجين|تنفس/],
  ["hr", /pouls|coeur|pulse|heart|نبض|قلب/],
];

/** With a file, the prepared answer still speaks about this patient. */
export function savedAnswer(prompt: string, lang: Lang, facts?: Facts | null) {
  const { savedAnswers } = getDict(lang);
  const text = plain(prompt);
  const topic = WORDS.find(([, words]) => words.test(text))?.[0] ?? "other";
  if (!facts) return savedAnswers[topic];
  const row = facts.rows.find(({ key }) => key === topic);
  if (row) return `**${rowText(row, lang)}.** ${savedAnswers[topic]}`;
  const changed = facts.rows.filter(({ state }) => state !== "usual").map((changedRow) => `- ${rowText(changedRow, lang)}`);
  return [situation(facts, lang), ...changed, "", saidText(facts, lang)].join("\n");
}
