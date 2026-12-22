// "If nothing changes": continues the last hours of measurements to estimate
// when the hospital score would ask for urgent help. An estimate, with a range.
import { news2, type Vitals } from "./news2";
import { KEYS, seeded, type Key } from "./patient";
import type { Point, Twin } from "./twin";

const PAST = 12; // hours used to see the direction
const AHEAD = 36; // further than this, a straight line means nothing
const FUTURES = 300; // possible futures drawn
const LIMITS: Record<Key, [number, number]> = { hr: [20, 220], rr: [4, 60], temp: [30, 42], spo2: [50, 100], sbp: [40, 250] };

type Line = { level: number; slope: number; levelError: number; slopeError: number; noise: number };

/** The straight line closest to the last values, and how unsure it is. */
function lineOf(values: number[]): Line {
  const n = values.length;
  const middle = (n - 1) / 2;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const spread = values.reduce((sum, _, x) => sum + (x - middle) ** 2, 0);
  const slope = values.reduce((sum, value, x) => sum + (x - middle) * (value - mean), 0) / spread;
  const noise = Math.sqrt(values.reduce((sum, value, x) => sum + (value - mean - slope * (x - middle)) ** 2, 0) / (n - 2));
  return { level: mean + slope * middle, slope, levelError: noise * Math.sqrt(1 / n + middle ** 2 / spread), slopeError: noise / Math.sqrt(spread), noise };
}

const toVitals = (value: (key: Key) => number) =>
  Object.fromEntries(
    KEYS.map((key) => {
      const [low, high] = LIMITS[key];
      const inside = Math.min(high, Math.max(low, value(key)));
      return [key, key === "temp" ? Math.round(inside * 10) / 10 : Math.round(inside)];
    }),
  ) as Record<Key, number>;

/** Earliest and latest likely hour, most likely hour, and the measurements then. */
export type Forecast = { from: number; to: number; likely: number; vitals: Vitals };

export function forecast(points: { vitals: Vitals }[], hour: number): Forecast | null {
  if (hour < PAST - 1 || news2(points[hour].vitals).urgent) return null;
  const recent = points.slice(Math.max(0, hour - PAST), hour + 1);
  const lines = Object.fromEntries(KEYS.map((key) => [key, lineOf(recent.map(({ vitals }) => vitals[key]))])) as Record<Key, Line>;
  const random = seeded(hour + 1);
  const bell = () => (random() + random() + random() - 1.5) * 2; // like a bell curve, spread of 1
  const reached: number[] = [];
  for (let i = 0; i < FUTURES; i++) {
    const drawn = Object.fromEntries(KEYS.map((key) => [key, { level: lines[key].level, slope: lines[key].slope + bell() * lines[key].slopeError }])) as Record<Key, { level: number; slope: number }>;
    let ahead = 1;
    while (ahead <= AHEAD && !news2(toVitals((key) => drawn[key].level + drawn[key].slope * ahead + bell() * lines[key].noise)).urgent) ahead++;
    reached.push(hour + ahead);
  }
  reached.sort((a, b) => a - b);
  const at = (share: number) => reached[Math.floor(share * (FUTURES - 1))];
  // Many futures never get there: say nothing rather than guess.
  if (at(0.8) > hour + AHEAD) return null;
  const likely = at(0.5);
  return { from: at(0.1), to: Math.min(at(0.9), hour + AHEAD), likely, vitals: toVitals((key) => lines[key].level + lines[key].slope * (likely - hour)) };
}

/** The predicted measurements as a point the twin's body can show. */
export function futurePoint({ likely, vitals }: Forecast, twin: Twin): Point {
  const z = Object.fromEntries(KEYS.map((key) => [key, (vitals[key] - twin.stats[key].mean) / twin.stats[key].sd])) as Record<Key, number>;
  return { hour: likely, vitals, z, score: 0, unusual: true, news: news2(vitals) };
}
