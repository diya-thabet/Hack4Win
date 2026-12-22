// How good is the detection? Virtual patients that were not used to build it,
// against two simpler methods and the hospital score. Simulated data only.
import { trainForest } from "./iforest";
import { news2, type Vitals } from "./news2";
import { EFFORT, KEYS, seeded, type Key } from "./patient";
import { dangers } from "./twin";

type Values = Record<Key, number>;
const USUAL: Values = { hr: 62, rr: 14, temp: 36.6, spo2: 98, sbp: 135 };
const PERSON: Values = { hr: 10, rr: 1.5, temp: 0.2, spo2: 1, sbp: 12 }; // people differ
const NOISE: Values = { hr: 3, rr: 0.8, temp: 0.15, spo2: 0.6, sbp: 4 }; // and vary
const DAY: Values = { hr: 6, rr: 1, temp: 0.3, spo2: -0.4, sbp: 8 }; // day and night
const ILL_24: Values = { hr: 26, rr: 6, temp: 1.2, spo2: -2, sbp: -23 };
const ILL_48: Values = { hr: 56, rr: 11, temp: 2.3, spo2: -6, sbp: -39 };

type Setting = { ill: boolean; effort: number; drop?: boolean };
const DROP = 11; // oxygen lost in one hour, nothing else moves
export const CASES = { ill: { ill: true, effort: 0 }, drop: { ill: true, effort: 0, drop: true }, stable: { ill: false, effort: 0 }, shortEffort: { ill: false, effort: 1 }, longEffort: { ill: false, effort: 4 } } satisfies Record<string, Setting>;
export type Case = keyof typeof CASES;
export const METHODS = ["twin", "rule", "forest", "news"] as const;
export type Method = (typeof METHODS)[number];
export type Result = Record<Method, { percent: number; hour: number | null }>;

function virtualPatient(seed: number, { ill, effort, drop }: Setting) {
  const random = seeded(seed);
  const usual = Object.fromEntries(KEYS.map((k) => [k, USUAL[k] + (random() * 2 - 1) * PERSON[k]])) as Values;
  const severity = 0.5 + random() * 0.7;
  const illness = (k: Key, h: number) => (h <= 24 ? (ILL_24[k] * h) / 24 : ILL_24[k] + ((ILL_48[k] - ILL_24[k]) * (h - 24)) / 24);
  const read = (h: number, followUp: boolean): Vitals => {
    const value = (k: Key) => {
      let raw = usual[k] + (random() + random() + random() - 1.5) * 2 * NOISE[k] + DAY[k] * Math.sin(((h - 9) / 12) * Math.PI);
      if (followUp && drop && k === "spo2" && h >= 20) raw -= DROP;
      if (followUp && ill && !drop) raw += severity * illness(k, h);
      if (followUp && h >= 20 && h < 20 + effort) raw += EFFORT[k];
      return k === "temp" ? Math.round(raw * 10) / 10 : Math.round(raw);
    };
    const vitals = Object.fromEntries(KEYS.map((k) => [k, value(k)])) as Values;
    return { ...vitals, spo2: Math.min(100, vitals.spo2) };
  };
  return { week: Array.from({ length: 168 }, (_, h) => read(h, false)), next: Array.from({ length: 49 }, (_, h) => read(h, true)) };
}

/** First hour each method alerts, -1 if never. */
function firstAlerts(seed: number, setting: Setting): Record<Method, number> {
  const { week, next } = virtualPatient(seed, setting);
  const stats = KEYS.map((k) => {
    const values = week.map((v) => v[k]);
    const mean = values.reduce((a, b) => a + b) / values.length;
    return [mean, Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length) || 1];
  });
  const z = (v: Vitals) => KEYS.map((k, i) => (v[k] - stats[i][0]) / stats[i][1]);
  const train = week.map(z);
  const score = trainForest(train, seeded(7));
  const threshold = train.map(score).sort((a, b) => a - b)[Math.floor(train.length * 0.99)];
  const far = (v: Vitals) => z(v).filter((x) => Math.abs(x) >= 2).length >= 2;
  const unusual = (v: Vitals) => score(z(v)) > threshold;
  const threeInARow = (test: (v: Vitals) => boolean) => next.findIndex((_, i) => i >= 2 && [0, 1, 2].every((j) => test(next[i - j])));
  const drift = threeInARow((v) => far(v) && unusual(v));
  const danger = next.findIndex((v) => dangers(v, Object.fromEntries(KEYS.map((k, i) => [k, z(v)[i]])) as Values).length > 0);
  return { twin: drift < 0 || danger < 0 ? Math.max(drift, danger) : Math.min(drift, danger), rule: threeInARow(far), forest: threeInARow(unusual), news: next.findIndex((v) => news2(v).urgent) };
}

/** Percentage of patients with an alert, and the hour by which half of them had it. */
export function evaluate(name: Case, patients: number, firstSeed: number): Result {
  const runs = Array.from({ length: patients }, (_, i) => firstAlerts(firstSeed + i, CASES[name]));
  return Object.fromEntries(
    METHODS.map((method) => {
      const hours = runs.map((run) => run[method]).filter((hour) => hour >= 0).sort((a, b) => a - b);
      return [method, { percent: Math.round((100 * hours.length) / patients), hour: CASES[name].ill && hours.length > 0 ? hours[hours.length >> 1] : null }];
    }),
  ) as Result;
}
