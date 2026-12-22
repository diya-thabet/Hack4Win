// The twin: learns this patient's normal, then judges each new reading.
import { trainForest } from "./iforest";
import { news2, type Vitals } from "./news2";
import { DEFAULT_SCENARIO, KEYS, seeded, simulate, type Key, type Scenario } from "./patient";

// The model must find this many unusual hours in a row before alerting.
const HOURS_IN_A_ROW = 3;
// And at least this many values must be far from the patient's own normal.
export const FAR = 2; // in standard deviations (usual spread of the patient)
const MIN_FAR_VALUES = 2;

export type Point = {
  hour: number;
  vitals: Vitals;
  z: Record<Key, number>;
  score: number;
  unusual: boolean;
  news: ReturnType<typeof news2>;
};

/**
 * A level that is dangerous for anyone must not wait three hours: it alerts at
 * once if the hospital score calls it urgent and it is not usual for this patient.
 */
export function dangers(vitals: Vitals, z: Record<Key, number>): Key[] {
  const { urgent, points } = news2(vitals);
  return urgent ? KEYS.filter((key) => points[key] > 0 && Math.abs(z[key]) >= FAR).sort((a, b) => points[b] - points[a]) : [];
}

export function buildTwin(scenario: Scenario = DEFAULT_SCENARIO) {
  const { baseline, episode } = simulate(scenario);

  const stats = Object.fromEntries(
    KEYS.map((key) => {
      const values = baseline.map((v) => v[key]);
      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
      return [key, { mean, sd: sd || 1 }];
    }),
  ) as Record<Key, { mean: number; sd: number }>;

  const zScores = (v: Vitals) =>
    Object.fromEntries(KEYS.map((k) => [k, (v[k] - stats[k].mean) / stats[k].sd])) as Record<Key, number>;
  const vector = (v: Vitals) => KEYS.map((k) => zScores(v)[k]);

  const random = seeded(7);
  const train = baseline.map(vector);
  const score = trainForest(train, random);
  // Threshold: only 1 normal hour in 100 scores higher.
  const sorted = train.map(score).sort((a, b) => a - b);
  const threshold = sorted[Math.floor(sorted.length * 0.99)];

  const judge = (vitals: Vitals, hour: number): Point => {
    const z = zScores(vitals);
    const s = score(vector(vitals));
    const far = KEYS.filter((k) => Math.abs(z[k]) >= FAR).length;
    return { hour, vitals, z, score: s, unusual: s > threshold && far >= MIN_FAR_VALUES, news: news2(vitals) };
  };

  const points = episode.map(judge);
  const drifting = (list: Point[], i: number) => i >= HOURS_IN_A_ROW - 1 && list.slice(i - HOURS_IN_A_ROW + 1, i + 1).every((p) => p.unusual);
  const alerts = (list: Point[]) => (p: Point, i: number) => drifting(list, i) || dangers(p.vitals, p.z).length > 0;
  const firstAlert = points.findIndex(alerts(points));
  /** Measurements at a dangerous level, when that is what raised the alert. */
  const danger = firstAlert >= 0 && !drifting(points, firstAlert) ? dangers(points[firstAlert].vitals, points[firstAlert].z) : [];
  const firstNews = points.findIndex((p) => p.news.urgent);

  // Count alerts the same rule would have raised during the normal week.
  const normal = baseline.map(judge);
  const falseAlerts = normal.filter(alerts(normal)).length;

  return { baseline, points, stats, threshold, firstAlert, danger, firstNews, falseAlerts };
}

export type Twin = ReturnType<typeof buildTwin>;

/** The hour the twin alerted, if it already had by `hour`. */
export function alertedAt(twin: Twin, hour: number): number | null {
  return twin.firstAlert >= 0 && hour >= twin.firstAlert ? twin.firstAlert : null;
}
