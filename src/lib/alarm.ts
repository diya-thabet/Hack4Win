// How serious a patient's state is, for the alarm box on the doctor's desk.
import { drivers } from "./explain";
import type { Key } from "./patient";
import { alertedAt, type Twin } from "./twin";

/** 0 nothing, 1 the twin alerted, 2 the hospital score is urgent, 3 its highest level or words of danger. */
export type Level = 0 | 1 | 2 | 3;
export type Reason = { key: Key; value: number } | "message" | null;
export type AlarmState = "calm" | "ringing" | "seen";

/** What the doctor already said "seen" to: a level, and a message (its time, in ms). */
export type Seen = { level: number; said: number };

const HIGHEST = 7; // NEWS2: emergency from 7 points

export function severity(twin: Twin, hour: number, message: boolean): { level: Level; reason: Reason } {
  if (message) return { level: 3, reason: "message" };
  if (alertedAt(twin, hour) === null) return { level: 0, reason: null };
  const point = twin.points[hour];
  const { total, urgent, points } = point.news;
  const keys = (Object.keys(point.vitals) as Key[]).filter((key) => key in twin.stats);
  const key = urgent ? keys.sort((a, b) => points[b] - points[a])[0] : (drivers(point, twin)[0]?.key ?? null);
  return { level: total >= HIGHEST ? 3 : urgent ? 2 : 1, reason: key && { key, value: point.vitals[key] } };
}

/** "Seen" silences what was seen, never something worse or newer. */
export function alarmState(level: Level, said: number, seen: Seen): AlarmState {
  if (level === 0) return "calm";
  return level > seen.level || said > seen.said ? "ringing" : "seen";
}

/** Names what is being shown, so that the button answers exactly that. */
export const alertCode = (id: string, level: Level, said: number) => `${id}.${level}.${said}`;

export function readAlertCode(text: unknown): { id: string; level: Level; said: number } | null {
  const found = typeof text === "string" && text.match(/^([0-9a-f-]{36})\.([1-3])\.(\d{1,15})$/i);
  return found ? { id: found[1], level: Number(found[2]) as Level, said: Number(found[3]) } : null;
}
