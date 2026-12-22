// How good is the detection? `pnpm evaluate` tries it on virtual patients that
// were not used to build it, against two simpler methods and the hospital score.
// Simulated data only: this checks the method, not its value for real people.
import { createRequire } from "node:module";

const load = createRequire(import.meta.url);
const { seeded, KEYS } = load("../.test-build/src/lib/patient.js");
const { trainForest } = load("../.test-build/src/lib/iforest.js");
const { news2 } = load("../.test-build/src/lib/news2.js");

const USUAL = { hr: 62, rr: 14, temp: 36.6, spo2: 98, sbp: 135 };
const PERSON = { hr: 10, rr: 1.5, temp: 0.2, spo2: 1, sbp: 12 }; // people differ
const NOISE = { hr: 3, rr: 0.8, temp: 0.15, spo2: 0.6, sbp: 4 }; // and vary
const DAY = { hr: 6, rr: 1, temp: 0.3, spo2: -0.4, sbp: 8 }; // day and night
const ILL_24 = { hr: 26, rr: 6, temp: 1.2, spo2: -2, sbp: -23 };
const ILL_48 = { hr: 56, rr: 11, temp: 2.3, spo2: -6, sbp: -39 };
const EFFORT = { hr: 35, rr: 6, temp: 0.2, spo2: -1, sbp: 20 };

function virtualPatient(seed, { ill = false, effort = 0 }) {
  const random = seeded(seed);
  const around = () => random() * 2 - 1;
  const usual = Object.fromEntries(KEYS.map((k) => [k, USUAL[k] + around() * PERSON[k]]));
  const severity = 0.5 + random() * 0.7;
  const illness = (k, h) => (h <= 24 ? (ILL_24[k] * h) / 24 : ILL_24[k] + ((ILL_48[k] - ILL_24[k]) * (h - 24)) / 24);
  const read = (h, followUp) => {
    const value = (k) => {
      let raw = usual[k] + (random() + random() + random() - 1.5) * 2 * NOISE[k] + DAY[k] * Math.sin(((h - 9) / 12) * Math.PI);
      if (followUp && ill) raw += severity * illness(k, h);
      if (followUp && h >= 20 && h < 20 + effort) raw += EFFORT[k];
      return k === "temp" ? Math.round(raw * 10) / 10 : Math.round(raw);
    };
    const vitals = Object.fromEntries(KEYS.map((k) => [k, value(k)]));
    return { ...vitals, spo2: Math.min(100, vitals.spo2) };
  };
  return { week: Array.from({ length: 168 }, (_, h) => read(h, false)), next: Array.from({ length: 49 }, (_, h) => read(h, true)) };
}

/** First hour each method alerts, -1 if never. */
function firstAlerts({ week, next }) {
  const stats = KEYS.map((k) => {
    const values = week.map((v) => v[k]);
    const mean = values.reduce((a, b) => a + b) / values.length;
    return [mean, Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length) || 1];
  });
  const z = (v) => KEYS.map((k, i) => (v[k] - stats[i][0]) / stats[i][1]);
  const train = week.map(z);
  const score = trainForest(train, seeded(7));
  const threshold = train.map(score).sort((a, b) => a - b)[Math.floor(train.length * 0.99)];
  const far = (v) => z(v).filter((x) => Math.abs(x) >= 2).length >= 2;
  const unusual = (v) => score(z(v)) > threshold;
  const threeInARow = (test) => next.findIndex((_, i) => i >= 2 && [0, 1, 2].every((j) => test(next[i - j])));
  return {
    "our twin": threeInARow((v) => far(v) && unusual(v)),
    "simple rule": threeInARow(far),
    "forest alone": threeInARow(unusual),
    NEWS2: next.findIndex((v) => news2(v).urgent),
  };
}

const PATIENTS = 200;
for (const [name, setting] of Object.entries({
  "getting worse": { ill: true },
  stable: {},
  "stable, 1 h of effort": { effort: 1 },
  "stable, 4 h of effort": { effort: 4 },
})) {
  const runs = Array.from({ length: PATIENTS }, (_, i) => firstAlerts(virtualPatient(5000 + i, setting)));
  console.log(`\n${name} (${PATIENTS} virtual patients)`);
  for (const method of Object.keys(runs[0])) {
    const hours = runs.map((run) => run[method]).filter((hour) => hour >= 0).sort((a, b) => a - b);
    const when = setting.ill ? `, half of them by hour ${hours[hours.length >> 1]}` : "";
    console.log(`  ${method.padEnd(13)} alerts for ${((100 * hours.length) / PATIENTS).toFixed(1)}%${when}`);
  }
}
