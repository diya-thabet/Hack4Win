// The simulated sensor's clock. Only a starting point is stored; every screen
// computes the hour from it, so the doctor and the patient always agree.
import { EPISODE_HOURS } from "./patient";

export type Clock = { base: number; startedAt: number | null };
export type ClockAction = { type: "start" } | { type: "pause" } | { type: "restart" } | { type: "seek"; hour: number };

export const HOUR_MS = 350; // one simulated hour

/** The clock stops by itself at the twin's alert, then at the end. */
export function readClock({ base, startedAt }: Clock, now: number, alertAt: number) {
  if (startedAt === null) return { hour: base, running: false };
  const stop = base < alertAt ? alertAt : EPISODE_HOURS;
  const reached = base + Math.floor(Math.max(0, now - startedAt) / HOUR_MS);
  return { hour: Math.min(reached, stop), running: reached < stop };
}

export function changeClock(clock: Clock, action: ClockAction, now: number, alertAt: number): Clock {
  const { hour } = readClock(clock, now, alertAt);
  switch (action.type) {
    case "start":
      return { base: hour, startedAt: now };
    case "pause":
      return { base: hour, startedAt: null };
    case "restart":
      return { base: 0, startedAt: null };
    case "seek":
      return { base: Math.min(EPISODE_HOURS, Math.max(0, Math.round(action.hour) || 0)), startedAt: null };
  }
}
