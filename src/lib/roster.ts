// The fictional patients followed by the doctor.
import type { Scenario } from "./patient";

export type Profile = {
  id: string;
  name: string;
  age: number;
  city: string;
  context: string;
  history: string;
};

export type Patient = Profile & { scenario: Scenario };

export const PATIENTS: Patient[] = [
  {
    id: "hedi",
    name: "M. Hédi B.",
    age: 67,
    city: "Monastir",
    context: "Retour à domicile après une opération abdominale",
    history: "Hypertension traitée, ancien fumeur",
    scenario: { seed: 2026, complication: true },
  },
  {
    id: "salma",
    name: "Mme Salma K.",
    age: 54,
    city: "Sousse",
    context: "Suivi après une hospitalisation pour pneumonie",
    history: "Diabète",
    scenario: { seed: 11, complication: false },
  },
  {
    id: "youssef",
    name: "M. Youssef M.",
    age: 29,
    city: "Mahdia",
    context: "Sportif, suivi après une intervention au genou",
    history: "Aucun antécédent",
    // A trained heart beats slowly at rest: his normal is not the usual one.
    scenario: { seed: 31, complication: false, normal: { hr: 49, sbp: 122 } },
  },
];

export type Ranked = { id: string; alerting: boolean; unusual: boolean };

/** Alerts first, then unusual readings, otherwise the original order. */
export function sortByRisk<T extends Ranked>(entries: T[]): T[] {
  const rank = (e: Ranked) => (e.alerting ? 2 : e.unusual ? 1 : 0);
  return [...entries].sort((a, b) => rank(b) - rank(a));
}
