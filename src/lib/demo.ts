// Chooses a saved answer when demo mode is on, there is no key, or the AI fails.
import type { Dict } from "../i18n/fr";
import { plain } from "./emergency";

const WORDS: [keyof Dict["savedAnswers"], RegExp][] = [
  ["temp", /temper|fievre|fever|حراره|حمي|حمى/],
  ["sbp", /tension|pression|pressure|ضغط/],
  ["spo2", /oxyg|spo|respir|breath|اكسجين|تنفس/],
  ["hr", /pouls|coeur|pulse|heart|نبض|قلب/],
];

export function savedAnswer(prompt: string, dict: Dict) {
  const text = plain(prompt);
  return dict.savedAnswers[WORDS.find(([, words]) => words.test(text))?.[0] ?? "other"];
}
