// What the patient says about themselves, kept as keys (not translated text)
// with the hour of follow-up, so it can be compared with the twin.
export const FEELINGS = ["well", "fever", "pain", "breath"] as const;
export const BARRIERS = ["noPain", "fear", "cost", "bother"] as const;
/** What the patient was doing just before: effort can explain an alert. */
export const ACTIVITIES = ["effort", "stress", "badSleep", "usual"] as const;
/** Score of the two PHQ-2 questions about mood, from 0 to 6. */
export const MOODS = ["mood0", "mood1", "mood2", "mood3", "mood4", "mood5", "mood6"] as const;
export const LOW_MOOD = 3; // from 3, the PHQ-2 asks for a conversation, not a diagnosis
export type Activity = (typeof ACTIVITIES)[number];
export type Mood = (typeof MOODS)[number];
export type Feeling = (typeof FEELINGS)[number];
export type Barrier = (typeof BARRIERS)[number];
export type Signal<K extends string = string> = { key: K; hour: number };

export type SignalKey = Feeling | Barrier | Activity | Mood;

const ALL: readonly string[] = [...FEELINGS, ...BARRIERS, ...ACTIVITIES, ...MOODS];
export const isSignal = (value: unknown): value is SignalKey => ALL.includes(value as string);

/** The last answer of this kind given by `hour`. `signals` has the newest first. */
export function latest<K extends string>(signals: Signal[], kind: readonly K[], hour: number): Signal<K> | null {
  return (signals.find((signal) => signal.hour <= hour && kind.includes(signal.key as K)) as Signal<K>) ?? null;
}
