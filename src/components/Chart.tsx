// One vital sign over the episode, with the patient's usual range as a band.
import { format } from "@/lib/explain";
import { LABELS, type Key } from "@/lib/patient";
import type { Twin } from "@/lib/twin";

// hints={false} hides what the twin knows (training, before the correction).
export function Chart({ name, twin, hour, hints = true }: { name: Key; twin: Twin; hour: number; hints?: boolean }) {
  const all = twin.points.map((p) => p.vitals[name]);
  const { mean, sd } = twin.stats[name];
  const min = Math.min(...all, mean - 2 * sd);
  const max = Math.max(...all, mean + 2 * sd);
  const x = (h: number) => (h / (twin.points.length - 1)) * 300;
  const y = (v: number) => 74 - ((v - min) / (max - min)) * 68;
  const current = twin.points[hour];
  const far = hints && Math.abs(current.z[name]) >= 2;
  const color = far ? "#d97706" : "#78716c";
  const status = !far ? "Comme d'habitude" : current.z[name] > 0 ? "▲ Plus haut que d'habitude" : "▼ Plus bas que d'habitude";

  return (
    <div className={`rounded-2xl border p-4 ${far ? "border-amber-500/60 bg-amber-500/10" : "border-stone-200 dark:border-white/10 bg-white dark:bg-white/5"}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm text-stone-700 dark:text-stone-300" title={LABELS[name].help}>
          {LABELS[name].name}
        </span>
        <span className="text-2xl font-semibold tabular-nums">
          {format(current.vitals[name])}
          <span className="ml-1 text-xs text-stone-600 dark:text-stone-400">{LABELS[name].unit}</span>
        </span>
      </div>
      {hints && (
        <p className={`text-sm font-medium ${far ? "text-amber-800 dark:text-amber-300" : "text-lime-700 dark:text-lime-400"}`}>
          {status}
        </p>
      )}
      <svg viewBox="0 0 300 80" className="mt-2 w-full" role="img" aria-label={`Évolution : ${LABELS[name].name}`}>
        {hints && (
          <rect x="0" width="300" y={y(mean + 2 * sd)} height={y(mean - 2 * sd) - y(mean + 2 * sd)} fill="#84cc16" opacity="0.14" />
        )}
        <polyline
          points={all.slice(0, hour + 1).map((v, h) => `${x(h)},${y(v)}`).join(" ")}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx={x(hour)} cy={y(current.vitals[name])} r="4" fill={color} />
      </svg>
      <p className="text-xs text-stone-500 dark:text-stone-400">
        Son habitude : {format(Math.round(mean * 10) / 10)} {LABELS[name].unit}
      </p>
    </div>
  );
}
