// The three fictional patients of the demo. Their words are in the dictionaries.
import type { Scenario } from "./patient";

export const DEMO_PATIENTS: { id: "hedi" | "salma" | "youssef"; age: number; scenario: Scenario }[] = [
  { id: "hedi", age: 67, scenario: { seed: 2026, complication: true } },
  { id: "salma", age: 54, scenario: { seed: 11, complication: false } },
  // A trained heart beats slowly at rest: his normal is not the usual one.
  { id: "youssef", age: 29, scenario: { seed: 31, complication: false, normal: { hr: 49, sbp: 122 } } },
];

/** Alerts first, then unread messages, otherwise the original order. */
export function sortByRisk<T extends { alerting: boolean; unread: number }>(entries: T[]): T[] {
  const rank = (e: T) => (e.alerting ? 2 : e.unread > 0 ? 1 : 0);
  return [...entries].sort((a, b) => rank(b) - rank(a));
}
