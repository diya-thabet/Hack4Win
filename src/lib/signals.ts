// What the patient says about themselves, kept as keys (not translated text)
// with the hour of follow-up, so it can be compared with the twin.
export const FEELINGS = ["well", "fever", "pain", "breath"] as const;
export const BARRIERS = ["noPain", "fear", "cost", "bother"] as const;
export type Feeling = (typeof FEELINGS)[number];
export type Barrier = (typeof BARRIERS)[number];
export type Signal<K extends string = string> = { key: K; hour: number };

export const isSignal = (value: unknown): value is Feeling | Barrier => [...FEELINGS, ...BARRIERS].includes(value as Feeling);

/** The last answer of this kind given by `hour`. `signals` has the newest first. */
export function latest<K extends string>(signals: Signal[], kind: readonly K[], hour: number): Signal<K> | null {
  return (signals.find((signal) => signal.hour <= hour && kind.includes(signal.key as K)) as Signal<K>) ?? null;
}
