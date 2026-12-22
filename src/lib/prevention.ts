// Everyday advice, written in advance and chosen by simple rules: no AI here.
import { plain } from "./emergency";

export const TOPICS = ["surgery", "pressure", "diabetes", "lungs", "move"] as const;
export type Topic = (typeof TOPICS)[number];

// Tested on text without accents: "ئ" has become "ي".
const WHEN: Record<Exclude<Topic, "move">, RegExp> = {
  surgery: /opera|chirurg|surg|cesar|c-section|قيصري|عملي|جراح/,
  pressure: /hypertens|tension|blood pressure|ضغط/,
  diabetes: /diabet|سكر/,
  lungs: /fumeu|tabac|smok|pneumo|poumon|lung|تدخين|مدخن|ريوي|الري[هت]/,
};

export const SOURCE: Record<Topic, string> = {
  surgery: "https://www.guysandstthomas.nhs.uk/health-information/surgical-wounds-and-preventing-infections",
  pressure: "https://www.who.int/news-room/fact-sheets/detail/sodium-reduction",
  diabetes: "https://www.who.int/news-room/fact-sheets/detail/diabetes",
  lungs: "https://www.who.int/news-room/fact-sheets/detail/tobacco",
  move: "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
};

/** At most three, the most specific first. Moving more is for everyone. */
export function adviceFor({ context, history }: { context: string; history: string }): Topic[] {
  const text = plain(`${context} ${history}`);
  return TOPICS.filter((topic) => topic === "move" || WHEN[topic].test(text)).slice(0, 3);
}
