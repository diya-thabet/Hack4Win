// One measurement: the previous day in grey, then the followed hours.
import { format } from "@/lib/explain";
import { LABELS, type Key } from "@/lib/patient";
import type { Twin } from "@/lib/twin";

const HISTORY_HOURS = 24;

// hints={false} hides what the twin knows (training, before the correction).
type Props = { name: Key; twin: Twin; hour: number; hints?: boolean };

function scale(twin: Twin, name: Key) {
  const { mean, sd } = twin.stats[name];
  const past = twin.baseline.slice(-HISTORY_HOURS).map((v) => v[name]);
  const all = [...past, ...twin.points.map((p) => p.vitals[name])];
  const low = mean - 2 * sd;
  const high = mean + 2 * sd;
  const min = Math.min(...all, low);
  const max = Math.max(...all, high);
  const x = (i: number) => (i / (all.length - 1)) * 300;
  const y = (v: number) => 74 - ((v - min) / (max - min)) * 68;
  const line = (from: number, to: number) => all.slice(from, to).map((v, i) => `${x(from + i)},${y(v)}`).join(" ");
  return { x, y, line, low, high, mean };
}

function status(z: number, far: boolean) {
  if (!far) return "Comme d'habitude";
  return z > 0 ? "▲ Plus haut que d'habitude" : "▼ Plus bas que d'habitude";
}

export function Chart({ name, twin, hour, hints = true }: Props) {
  const { x, y, line, low, high, mean } = scale(twin, name);
  const current = twin.points[hour];
  const value = current.vitals[name];
  const far = hints && Math.abs(current.z[name]) >= 2;
  const color = far ? "#d97706" : "#78716c";
  const now = HISTORY_HOURS + hour;

  return (
    <div
      className={`rounded-2xl border p-4 transition-colors duration-500 ${
        far ? "border-amber-500/60 bg-amber-500/10" : "border-stone-200 bg-white dark:border-white/10 dark:bg-white/5"
      }`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm text-stone-700 dark:text-stone-300" title={LABELS[name].help}>
          {LABELS[name].name}
        </span>
        <span className="text-2xl font-semibold tabular-nums">
          {format(value)}
          <span className="ml-1 text-xs text-stone-600 dark:text-stone-400">{LABELS[name].unit}</span>
        </span>
      </div>
      {hints && (
        <p className={`text-sm font-medium ${far ? "text-amber-800 dark:text-amber-300" : "text-lime-700 dark:text-lime-400"}`}>
          {status(current.z[name], far)}
        </p>
      )}
      <svg viewBox="0 0 300 80" className="mt-2 w-full" role="img" aria-label={`Évolution : ${LABELS[name].name}`}>
        {hints && <rect x="0" width="300" y={y(high)} height={y(low) - y(high)} fill="#84cc16" opacity="0.14" />}
        <polyline points={line(0, HISTORY_HOURS)} fill="none" stroke="#a8a29e" strokeWidth="1.5" opacity="0.6" />
        <line x1={x(HISTORY_HOURS)} x2={x(HISTORY_HOURS)} y1="0" y2="80" stroke="#a8a29e" strokeDasharray="3 3" />
        <polyline points={line(HISTORY_HOURS, now + 1)} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx={x(now)} cy={y(value)} r="4" fill={color} />
      </svg>
      <p className="text-xs text-stone-500 dark:text-stone-400">
        Son habitude : {format(Math.round(mean * 10) / 10)} {LABELS[name].unit} · en gris : la veille
      </p>
    </div>
  );
}
