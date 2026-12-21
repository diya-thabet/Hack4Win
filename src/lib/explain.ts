// What moved, from the numbers alone: nothing here can be invented.
import { KEYS } from "./patient";
import { FAR, type Point, type Twin } from "./twin";

/** Values far from this patient's normal, the furthest first. */
export function drivers(point: Point, twin: Twin) {
  return KEYS.filter((key) => Math.abs(point.z[key]) >= FAR)
    .sort((a, b) => Math.abs(point.z[b]) - Math.abs(point.z[a]))
    .map((key) => ({ key, now: point.vitals[key], usual: twin.stats[key].mean }));
}
