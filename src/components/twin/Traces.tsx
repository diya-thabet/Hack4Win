"use client";

// The five measurements on one shared clock. The red area is the distance
// between the patient and their own habits.
import { useWords } from "@/i18n/client";
import { KEYS, type Key } from "@/lib/patient";
import { level } from "@/lib/reading";
import { FAR, type Twin } from "@/lib/twin";
import { Hint } from "../shared/Hint";
import { Term, TERM_OF } from "../shared/Term";

const PAST = 24; // hours of the normal week shown before the start
const W = 1000;
const H = 100;

// hints={false} hides what the twin knows (training, before the correction).
type Props = { twin: Twin; hour: number; hints?: boolean };

function geometry(twin: Twin, name: Key, shown: number) {
  const { mean, sd } = twin.stats[name];
  const all = [...twin.baseline.slice(-PAST).map((v) => v[name]), ...twin.points.map((p) => p.vitals[name])];
  const low = mean - FAR * sd;
  const high = mean + FAR * sd;
  const min = Math.min(...all, low);
  const max = Math.max(...all, high);
  const x = (i: number) => (i / (all.length - 1)) * W;
  const y = (v: number) => H - 6 - ((v - min) / (max - min)) * (H - 12);
  const seen = all.slice(0, shown + 1);
  const line = seen.map((v, i) => `${x(i)},${y(v)}`);
  const edge = seen.map((v, i) => `${x(i)},${y(Math.min(high, Math.max(low, v)))}`).reverse();
  return { x, y, low, high, line: line.join(" "), gap: [...line, ...edge].join(" ") };
}

function Trace({ name, twin, hour, hints }: Required<Props> & { name: Key }) {
  const { t, n, fill } = useWords();
  const point = twin.points[hour];
  const value = point.vitals[name];
  const { x, y, low, high, line, gap } = geometry(twin, name, PAST + hour);
  const far = hints && level(point.z[name]) !== "usual";
  return (
    <div className="grid items-center gap-x-6 py-2 sm:grid-cols-[13rem_1fr]">
      <div className="flex items-baseline justify-between gap-2">
        <Term id={TERM_OF[name]}>{t.vitals[name].name}</Term>
        <span dir="ltr" className={`carved text-2xl font-bold tabular-nums transition-colors ${far ? "text-alert" : ""}`}>
          {n(value)} <span className="text-sm font-medium text-ink-soft">{t.vitals[name].unit}</span>
        </span>
      </div>
      <div dir="ltr" className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-[clamp(3rem,9vh,5rem)] w-full" role="img" aria-label={fill(t.twin.evolution, { name: t.vitals[name].name })}>
          {hints && <rect width={W} y={y(high)} height={y(low) - y(high)} className="fill-calm/15" />}
          {hints && <polygon points={gap} className="fill-alert/35" />}
          <line x1={x(PAST)} x2={x(PAST)} y2={H} className="stroke-line" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <polyline points={line} fill="none" className="stroke-ink" strokeWidth="2.25" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <span
          aria-hidden
          className={`absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ${far ? "bg-alert" : "bg-ink"}`}
          style={{ left: `${(x(PAST + hour) / W) * 100}%`, top: `${y(value)}%` }}
        />
      </div>
    </div>
  );
}

export function Traces({ twin, hour, hints = true }: Props) {
  const { t, fill } = useWords();
  return (
    <section aria-label={t.nav.measures}>
      <div className="divide-y divide-line">
        {KEYS.map((key) => (
          <Trace key={key} name={key} twin={twin} hour={hour} hints={hints} />
        ))}
      </div>
      <div className="grid gap-x-6 text-sm text-ink-soft sm:grid-cols-[13rem_1fr]">
        <span>{hints && <Hint id="traces" />}</span>
        <p dir="ltr" className="relative h-6">
          <span className="absolute left-0">{t.twin.dayBefore}</span>
          <span className="absolute left-1/3">{t.twin.begin}</span>
          <span className="absolute right-0">{fill(t.common.hours, { n: twin.points.length - 1 })}</span>
        </p>
      </div>
    </section>
  );
}
