// Fictional patients and simulated readings, one per hour.
import type { Vitals } from "./news2";

export const BASELINE_HOURS = 7 * 24;
export const EPISODE_HOURS = 48;

export const KEYS = ["hr", "rr", "temp", "spo2", "sbp"] as const;
export type Key = (typeof KEYS)[number];

const NORMAL: Record<Key, number> = { hr: 62, rr: 14, temp: 36.6, spo2: 98, sbp: 135 };
const NOISE: Record<Key, number> = { hr: 3, rr: 0.8, temp: 0.15, spo2: 0.6, sbp: 4 };

// Complication: hour 24 gives the values of the demo script, hour 48 is severe.
const AT_24H: Record<Key, number> = { hr: 88, rr: 20, temp: 37.8, spo2: 96, sbp: 112 };
const AT_48H: Record<Key, number> = { hr: 118, rr: 25, temp: 38.9, spo2: 92, sbp: 96 };

// Small seeded generator: the same "random" values on every run of the demo.
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function reading(target: Record<Key, number>, random: () => number): Vitals {
  const value = (key: Key) => {
    // Sum of three uniforms: close to a bell curve, never far out.
    const noise = (random() + random() + random() - 1.5) * 2 * NOISE[key];
    const raw = target[key] + noise;
    return key === "temp" ? Math.round(raw * 10) / 10 : Math.round(raw);
  };
  return { hr: value("hr"), rr: value("rr"), temp: value("temp"), spo2: Math.min(100, value("spo2")), sbp: value("sbp") };
}

function between(a: Record<Key, number>, b: Record<Key, number>, t: number) {
  return Object.fromEntries(KEYS.map((k) => [k, a[k] + (b[k] - a[k]) * t])) as Record<Key, number>;
}

export type Scenario = {
  seed: number;
  complication: boolean;
  /** This patient's own resting values, when they differ from the default. */
  normal?: Partial<Record<Key, number>>;
  /** Physical effort: the body changes for a few hours, then comes back. */
  effort?: { from: number; hours: number };
  /** From this hour, breathing suddenly gets worse, as in an asthma attack. */
  attackAt?: number;
};

export const EFFORT: Record<Key, number> = { hr: 35, rr: 6, temp: 0.2, spo2: -1, sbp: 20 };

export const ATTACK: Record<Key, number> = { hr: 25, rr: 8, temp: 0, spo2: -9, sbp: 5 };

export const DEFAULT_SCENARIO: Scenario = { seed: 2026, complication: true };

export function simulate({ seed, complication, normal, effort, attackAt }: Scenario = DEFAULT_SCENARIO) {
  const random = seeded(seed);
  const usual = { ...NORMAL, ...normal };
  const target = (hour: number) => {
    const plus = (change: Record<Key, number>) => Object.fromEntries(KEYS.map((k) => [k, usual[k] + change[k]])) as Record<Key, number>;
    if (effort && hour >= effort.from && hour < effort.from + effort.hours) return plus(EFFORT);
    if (attackAt !== undefined && hour >= attackAt) return plus(ATTACK);
    if (!complication) return usual;
    if (hour <= 24) return between(usual, AT_24H, hour / 24);
    return between(AT_24H, AT_48H, (hour - 24) / 24);
  };
  const baseline = Array.from({ length: BASELINE_HOURS }, () => reading(usual, random));
  const episode = Array.from({ length: EPISODE_HOURS + 1 }, (_, hour) => reading(target(hour), random));
  return { baseline, episode };
}
