"use client";

// The twin's 3D body, with the five measurements around it.
import { Pause, Play, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { useWords } from "@/i18n/client";
import { names } from "@/lib/facts";
import { forecast, futurePoint, type Forecast } from "@/lib/forecast";
import type { Key } from "@/lib/patient";
import { level } from "@/lib/reading";
import type { Point, Twin } from "@/lib/twin";
import { Hint } from "../shared/Hint";
import { Term, TERM_OF } from "../shared/Term";
import { Gauge } from "./Gauge";
import { Race } from "./Race";
import { TwinBody } from "./TwinBody";

type Props = {
  name: string;
  twin: Twin;
  hour: number;
  alerting: boolean;
  running: boolean;
  onToggle: () => void;
  onRestart: () => void;
  onSeek: (hour: number) => void;
  onSeekEnd: () => void;
};

function Measure({ name, point }: { name: Key; point: Point }) {
  const { t, n } = useWords();
  const state = level(point.z[name]);
  return (
    <div>
      <p className="text-ink-soft"><Term id={TERM_OF[name]}>{t.vitals[name].name}</Term> {name === "hr" && <Hint id="gauge" />}</p>
      <p dir="ltr" className={`carved text-3xl leading-tight font-bold tabular-nums rtl:text-end transition-colors duration-300 ${state === "usual" ? "" : "text-alert"}`}>
        {n(point.vitals[name])} <span className="text-lg font-medium text-ink-soft">{t.vitals[name].unit}</span>
      </p>
      <Gauge z={point.z[name]} />
      <p className={`text-sm ${state === "usual" ? "text-ink-soft" : "font-semibold text-alert"}`}>{t.levels[state]}</p>
    </div>
  );
}

function Status({ name, alerting, danger }: { name: string; alerting: boolean; danger: Key[] }) {
  const { t, fill, lang } = useWords();
  const changed = danger.length > 0 ? fill(t.twin.dangerText, { what: names(danger, lang) }) : t.twin.changedText;
  return (
    <div role={alerting ? "alert" : "status"}>
      <h1 className="text-[clamp(1.7rem,2.8vw,2.6rem)] leading-tight font-extrabold">
        {fill(alerting ? t.twin.changed : t.twin.calm, { name })} <Hint id="alert" />
      </h1>
      <p className="mt-1 max-w-[80ch] text-ink-soft">
        {alerting ? changed : t.twin.calmText}
      </p>
    </div>
  );
}

function PlayButton({ hour, last, running, onToggle }: { hour: number; last: number; running: boolean; onToggle: () => void }) {
  const { t } = useWords();
  const label = running ? t.twin.pause : hour === 0 ? t.twin.start : t.twin.resume;
  const Icon = running ? Pause : Play;
  return (
    <button onClick={onToggle} disabled={hour === last} className="btn btn-main flex items-center gap-2">
      <Icon className="size-5" aria-hidden /> {label}
    </button>
  );
}

/** "If nothing changes": a range, never a promise, and a look at the body then. */
function Future({ future, seen, onSee }: { future: Forecast; seen: boolean; onSee: () => void }) {
  const { t, fill } = useWords();
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 rounded-[14px] bg-sheet px-5 py-4">
      <div className="max-w-[72ch]">
        <p className="carved text-xl font-bold">{fill(t.twin.future, { from: future.from, to: future.to })}</p>
        <p className="mt-1 text-sm text-ink-soft">{t.twin.futureHow}</p>
      </div>
      <button onClick={onSee} aria-pressed={seen} className="btn btn-main">
        {seen ? t.twin.futureBack : t.twin.futureSee}
      </button>
    </div>
  );
}

export function Stage({ name, twin, hour, alerting, running, onToggle, onRestart, onSeek, onSeekEnd }: Props) {
  const { t, fill } = useWords();
  const future = useMemo(() => (alerting ? forecast(twin.points, hour) : null), [alerting, twin, hour]);
  const [seenAt, setSeenAt] = useState<number | null>(null); // forgotten as soon as the hour moves
  const projected = future && seenAt === hour ? futurePoint(future, twin) : null;
  const point = projected ?? twin.points[hour];
  return (
    <section className={`film relative overflow-hidden rounded-[28px] p-5 sm:px-8 sm:py-6 ${projected ? "outline-3 -outline-offset-8 outline-calm outline-dashed" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-5">
        {projected ? (
          <div role="status">
            <p className="carved text-[clamp(1.7rem,2.8vw,2.6rem)] leading-tight font-extrabold">{fill(t.twin.futureTitle, { name, n: projected.hour })}</p>
            <p className="mt-1 max-w-[80ch] text-ink-soft">{t.twin.futureText}</p>
          </div>
        ) : (
          <Status name={name} alerting={alerting} danger={twin.danger} />
        )}
        <div className="flex items-center gap-2">
          <span className="carved me-3 text-3xl font-bold tabular-nums">{fill(t.common.hours, { n: hour })}</span>
          <PlayButton hour={hour} last={twin.points.length - 1} running={running} onToggle={onToggle} />
          <button onClick={onRestart} className="btn btn-quiet" aria-label={t.twin.restart}>
            <RotateCcw className="size-5" aria-hidden />
          </button>
          <Hint id="clock" />
        </div>
      </div>

      <div className="relative mt-2 grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-[15rem_1fr_15rem]">
        <div className="relative z-10 flex flex-col justify-evenly gap-3">
          <Measure name="hr" point={point} />
          <Measure name="sbp" point={point} />
        </div>
        <div className="relative order-first col-span-2 lg:order-none lg:col-span-1">
          <TwinBody point={point} />
          {alerting && <span aria-hidden className="wave pointer-events-none absolute top-[44%] left-1/2 size-[1400px] rounded-full border-[40px] border-alert" />}
        </div>
        <div className="relative z-10 flex flex-col justify-evenly gap-3">
          <Measure name="temp" point={point} />
          <Measure name="rr" point={point} />
          <Measure name="spo2" point={point} />
        </div>
      </div>

      {future && <Future future={future} seen={projected !== null} onSee={() => setSeenAt(projected ? null : hour)} />}

      <div className="mt-4">
        <Race twin={twin} hour={hour} future={future} onSeek={onSeek} onSeekEnd={onSeekEnd} />
      </div>
    </section>
  );
}
