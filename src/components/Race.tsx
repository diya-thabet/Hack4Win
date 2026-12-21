// Two lanes, one clock: who warns first, the hospital score or the twin?
import type { Twin } from "@/lib/twin";

type Props = { twin: Twin; hour: number; onSeek?: (hour: number) => void; student?: number | null };
type LaneProps = { label: string; hint: string; alertAt: number; hour: number; last: number };

const percent = (hour: number, last: number) => `${(hour / last) * 100}%`;

function Lane({ label, hint, alertAt, hour, last }: LaneProps) {
  const alerted = alertAt >= 0 && hour >= alertAt;
  return (
    <div className="grid items-center gap-x-5 gap-y-1 sm:grid-cols-[13rem_1fr]">
      <p>
        <span className="font-semibold">{label}</span> <span className="block text-sm text-ink-soft">{hint}</span>
      </p>
      <div className="relative h-9 overflow-hidden rounded-md bg-sheet">
        <div className="absolute inset-y-0 left-0 bg-calm/45 transition-[width] duration-300" style={{ width: percent(hour, last) }} />
        {alerted && (
          <div
            className="absolute inset-y-0 bg-alert transition-[width] duration-300"
            style={{ left: percent(alertAt, last), width: percent(hour - alertAt, last) }}
          />
        )}
        {alerted && (
          <span
            className="absolute inset-y-0 flex items-center rounded-sm bg-alert px-2 text-sm font-bold whitespace-nowrap text-paper"
            style={{ left: percent(alertAt, last) }}
          >
            Alerte à {alertAt} h
          </span>
        )}
      </div>
    </div>
  );
}

export function Race({ twin, hour, onSeek, student }: Props) {
  const last = twin.points.length - 1;
  const { firstAlert, firstNews } = twin;
  const { total } = twin.points[hour].news;
  const bothAlerted = firstAlert >= 0 && firstNews >= 0 && hour >= firstNews;
  return (
    <div className="space-y-3">
      <Lane label="Score de l'hôpital" hint={`NEWS2 : ${total} ${total > 1 ? "points" : "point"}`} alertAt={firstNews} hour={hour} last={last} />
      <Lane label="Jumeau numérique" hint="limites de ce patient" alertAt={firstAlert} hour={hour} last={last} />
      {student != null && <Lane label="Vous" hint="votre décision" alertAt={student} hour={hour} last={last} />}
      {onSeek && (
        <div className="grid items-center gap-x-5 sm:grid-cols-[13rem_1fr]">
          <span className="text-sm text-ink-soft">Déplacez pour changer d&apos;heure</span>
          <input
            type="range"
            min={0}
            max={last}
            value={hour}
            onChange={(event) => onSeek(Number(event.target.value))}
            aria-label="Heure de la simulation"
            aria-valuetext={`${hour} h`}
            className="slider"
          />
        </div>
      )}
      {bothAlerted && (
        <p className="carved text-xl font-bold" role="status">
          Dans cette simulation, le jumeau prévient {firstNews - firstAlert} h avant le score.
        </p>
      )}
    </div>
  );
}
