// Classes one measurement: used by every screen, so they all agree.
import { FAR } from "./twin";

export type Level = "usual" | "high" | "low";

export function level(z: number): Level {
  if (Math.abs(z) < FAR) return "usual";
  return z > 0 ? "high" : "low";
}

/** Where to draw the value on a gauge, in %: 50 is the patient's average. */
export function gaugePosition(z: number) {
  return Math.min(96, Math.max(4, 50 + z * GAUGE_STEP));
}
export const GAUGE_STEP = 5;
