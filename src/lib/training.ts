// Three cases for a class: an illness, an effort, and a body that is simply
// different. Alerting every time is as wrong as never alerting.
import type { Scenario } from "./patient";
import type { Twin } from "./twin";

export type CaseId = "operated" | "hypertensive" | "runner";
export const CASES: { id: CaseId; ill: boolean; scenario: Scenario }[] = [
  { id: "operated", ill: true, scenario: { seed: 77, complication: true, normal: { hr: 70, sbp: 126 } } },
  { id: "hypertensive", ill: false, scenario: { seed: 5, complication: false, normal: { hr: 68, sbp: 138 }, effort: { from: 16, hours: 4 } } },
  { id: "runner", ill: false, scenario: { seed: 31, complication: false, normal: { hr: 47, sbp: 112 } } },
];

export type Outcome = "caught" | "hunch" | "late" | "missed" | "falseAlarm" | "right";
const TOO_SOON = 6; // before this hour nothing can be seen yet

export function outcomeOf(answer: number | null, ill: boolean, twin: Pick<Twin, "firstNews">): Outcome {
  if (!ill) return answer === null ? "right" : "falseAlarm";
  if (answer === null) return "missed";
  if (answer < TOO_SOON) return "hunch";
  return answer < twin.firstNews ? "caught" : "late";
}

export const isGood = (outcome: Outcome) => outcome === "caught" || outcome === "right";
