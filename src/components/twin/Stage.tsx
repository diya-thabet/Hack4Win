"use client";

// The twin as a radiograph, with the five measurements around it.
import { Pause, Play, RotateCcw } from "lucide-react";
import { useWords } from "@/i18n/client";
import type { Key } from "@/lib/patient";
import { level } from "@/lib/reading";
import type { Point, Twin } from "@/lib/twin";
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
      <p className="text-ink-soft"><Term id={TERM_OF[name]}>{t.vitals[name].name}</Term></p>
      <p dir="ltr" className={`carved text-3xl leading-tight font-bold tabular-nums rtl:text-end transition-colors duration-300 ${state === "usual" ? "" : "text-alert"}`}>
        {n(point.vitals[name])} <span className="text-lg font-medium text-ink-soft">{t.vitals[name].unit}</span>
      </p>
      <Gauge z={point.z[name]} />
      <p className={`text-sm ${state === "usual" ? "text-ink-soft" : "font-semibold text-alert"}`}>{t.levels[state]}</p>
    </div>
  );
}

function Status({ name, alerting }: { name: string; alerting: boolean }) {
  const { t, fill } = useWords();
  return (
    <div role={alerting ? "alert" : "status"}>
      <h1 className="text-[clamp(1.7rem,2.8vw,2.6rem)] leading-tight font-extrabold">
        {fill(alerting ? t.twin.changed : t.twin.calm, { name })}
      </h1>
      <p className="mt-1 max-w-[80ch] text-ink-soft">
        {alerting ? t.twin.changedText : t.twin.calmText}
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

export function Stage({ name, twin, hour, alerting, running, onToggle, onRestart, onSeek, onSeekEnd }: Props) {
  const { t, fill } = useWords();
  const point = twin.points[hour];
  return (
    <section className="film relative overflow-hidden rounded-[28px] p-5 sm:px-8 sm:py-6">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <Status name={name} alerting={alerting} />
        <div className="flex items-center gap-2">
          <span className="carved me-3 text-3xl font-bold tabular-nums">{fill(t.common.hours, { n: hour })}</span>
          <PlayButton hour={hour} last={twin.points.length - 1} running={running} onToggle={onToggle} />
          <button onClick={onRestart} className="btn btn-quiet" aria-label={t.twin.restart}>
            <RotateCcw className="size-5" aria-hidden />
          </button>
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

      <div className="mt-4">
        <Race twin={twin} hour={hour} onSeek={onSeek} onSeekEnd={onSeekEnd} />
      </div>
    </section>
  );
}
