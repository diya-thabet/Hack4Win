"use client";

// The twin as a radiograph, with the five measurements around it.
import { Pause, Play, RotateCcw } from "lucide-react";
import { format } from "@/lib/explain";
import { LABELS, type Key } from "@/lib/patient";
import { level, LEVEL_TEXT } from "@/lib/reading";
import type { Point, Twin } from "@/lib/twin";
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
};

function Measure({ name, point }: { name: Key; point: Point }) {
  const state = level(point.z[name]);
  return (
    <div>
      <p className="text-ink-soft">{LABELS[name].name}</p>
      <p className={`carved text-3xl leading-tight font-bold tabular-nums transition-colors duration-300 ${state === "usual" ? "" : "text-alert"}`}>
        {format(point.vitals[name])} <span className="text-lg font-medium text-ink-soft">{LABELS[name].unit}</span>
      </p>
      <Gauge z={point.z[name]} />
      <p className={`text-sm ${state === "usual" ? "text-ink-soft" : "font-semibold text-alert"}`}>{LEVEL_TEXT[state]}</p>
    </div>
  );
}

function Status({ name, alerting }: { name: string; alerting: boolean }) {
  return (
    <div role={alerting ? "alert" : "status"}>
      <h1 className="text-[clamp(1.7rem,2.8vw,2.6rem)] leading-tight font-extrabold">
        {alerting ? `L'état de ${name} change` : `${name} va comme d'habitude`}
      </h1>
      <p className="mt-1 max-w-[80ch] text-ink-soft">
        {alerting
          ? "Plusieurs mesures s'éloignent de ses habitudes. Un soignant doit vérifier."
          : "Le jumeau compare chaque heure à la semaine normale de ce patient."}
      </p>
    </div>
  );
}

function PlayButton({ hour, last, running, onToggle }: { hour: number; last: number; running: boolean; onToggle: () => void }) {
  const label = running ? "Pause" : hour === 0 ? "Lancer les 48 heures" : "Continuer";
  const Icon = running ? Pause : Play;
  return (
    <button onClick={onToggle} disabled={hour === last} className="btn btn-main flex items-center gap-2">
      <Icon className="size-5" aria-hidden /> {label}
    </button>
  );
}

export function Stage({ name, twin, hour, alerting, running, onToggle, onRestart, onSeek }: Props) {
  const point = twin.points[hour];
  return (
    <section className="film relative overflow-hidden rounded-[28px] p-5 sm:px-8 sm:py-6">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <Status name={name} alerting={alerting} />
        <div className="flex items-center gap-2">
          <span className="carved mr-3 text-3xl font-bold tabular-nums">{hour} h</span>
          <PlayButton hour={hour} last={twin.points.length - 1} running={running} onToggle={onToggle} />
          <button onClick={onRestart} className="btn btn-quiet" aria-label="Recommencer à zéro">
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
        <Race twin={twin} hour={hour} onSeek={onSeek} />
      </div>
    </section>
  );
}
