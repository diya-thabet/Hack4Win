// Two lanes, one clock: who warns first, the hospital score or the twin?
"use client";

import { useWords } from "@/i18n/client";
import type { Forecast } from "@/lib/forecast";
import type { Twin } from "@/lib/twin";
import { Hint } from "../shared/Hint";
import { Term } from "../shared/Term";

type Props = { twin: Twin; hour: number; onSeek?: (hour: number) => void; onSeekEnd?: () => void; future?: Forecast | null; student?: number | null };
type LaneProps = { label: React.ReactNode; hint: string; alertAt: number; hour: number; last: number; future?: Forecast | null };

const percent = (hour: number, last: number) => `${(hour / last) * 100}%`;

function Lane({ label, hint, alertAt, hour, last, future }: LaneProps) {
  const { t, fill } = useWords();
  const alerted = alertAt >= 0 && hour >= alertAt;
  return (
    <div className="grid items-center gap-x-5 gap-y-1 sm:grid-cols-[13rem_1fr]">
      <p>
        <span className="font-semibold">{label}</span> <span className="block text-sm text-ink-soft">{hint}</span>
      </p>
      <div dir="ltr" className="relative h-9 overflow-hidden rounded-md bg-sheet">
        <div className="absolute inset-y-0 left-0 bg-calm/45 transition-[width] duration-300" style={{ width: percent(hour, last) }} />
        {future && !alerted && future.from <= last && (
          <div
            className="absolute inset-y-0 flex items-center overflow-hidden rounded-sm border-2 border-dashed border-alert px-2 text-sm font-semibold whitespace-nowrap text-alert"
            style={{ left: percent(future.from, last), width: percent(Math.min(future.to, last) - future.from, last) }}
          >
            <bdi>{t.twin.futureBand}</bdi>
          </div>
        )}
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
            <bdi>{fill(t.twin.alertAt, { n: alertAt })}</bdi>
          </span>
        )}
      </div>
    </div>
  );
}

export function Race({ twin, hour, onSeek, onSeekEnd, future, student }: Props) {
  const { t, fill } = useWords();
  const last = twin.points.length - 1;
  const { firstAlert, firstNews } = twin;
  const { total } = twin.points[hour].news;
  const bothAlerted = firstAlert >= 0 && firstNews >= 0 && hour >= firstNews && firstNews > firstAlert;
  return (
    <div className="space-y-3">
      <Lane label={<Term id="news2">{t.twin.hospital}</Term>} hint={fill(t.twin.points, { n: total })} alertAt={firstNews} hour={hour} last={last} future={future} />
      <Lane label={<><Term id="twin">{t.twin.twin}</Term> <Hint id="race" /></>} hint={t.twin.twinHint} alertAt={firstAlert} hour={hour} last={last} />
      {student != null && <Lane label={t.twin.you} hint={t.twin.youHint} alertAt={student} hour={hour} last={last} />}
      {onSeek && (
        <div className="grid items-center gap-x-5 sm:grid-cols-[13rem_1fr]">
          <span className="text-sm text-ink-soft">{t.twin.seek}</span>
          <input
            type="range"
            dir="ltr"
            min={0}
            max={last}
            value={hour}
            onChange={(event) => onSeek(Number(event.target.value))}
            onPointerUp={onSeekEnd}
            onKeyUp={onSeekEnd}
            onBlur={onSeekEnd}
            aria-label={t.twin.seekLabel}
            aria-valuetext={fill(t.common.hours, { n: hour })}
            className="slider"
          />
        </div>
      )}
      {bothAlerted && (
        <p className="carved text-xl font-bold" role="status">
          {fill(t.twin.lead, { n: firstNews - firstAlert })}
        </p>
      )}
    </div>
  );
}
