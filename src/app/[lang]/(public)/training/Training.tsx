"use client";

// Training: the student watches the same case and says when they would alert.
import { useEffect, useMemo, useState } from "react";
import { Correction } from "@/components/public/Correction";
import { Traces } from "@/components/twin/Traces";
import { useWords } from "@/i18n/client";
import { buildTwin } from "@/lib/twin";

export function Training() {
  const { t, fill } = useWords();
  const twin = useMemo(() => buildTwin(), []);
  const [hour, setHour] = useState(0);
  const [running, setRunning] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const last = twin.points.length - 1;
  const done = answer !== null || hour === last;

  useEffect(() => {
    if (!running || done) return;
    const timer = setTimeout(() => setHour((h) => Math.min(h + 1, last)), 700);
    return () => clearTimeout(timer);
  }, [running, hour, done, last]);

  function reset() {
    setHour(0);
    setRunning(false);
    setAnswer(null);
  }

  return (
    <main className="mx-auto w-full max-w-[1400px] space-y-8 px-3 pb-12 sm:px-8">
      <section className="film rounded-[28px] p-5 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div>
            <h1 className="text-[clamp(1.8rem,3.4vw,3rem)] leading-tight font-extrabold">{t.training.title}</h1>
            <p className="mt-2 max-w-[62ch] text-ink-soft">
              {t.training.intro}
            </p>
          </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="carved me-3 text-4xl font-bold tabular-nums">{fill(t.common.hours, { n: hour })}</span>
          {hour > 0 && (
            <button onClick={() => setAnswer(hour)} disabled={done} className="btn btn-main text-lg">
              {t.training.alert}
            </button>
          )}
          <button onClick={() => setRunning(!running)} disabled={done} className={`btn ${hour === 0 ? "btn-main text-lg" : "btn-quiet"}`}>
            {running ? t.twin.pause : hour === 0 ? t.training.start : t.twin.resume}
          </button>
          {hour > 0 && (
            <button onClick={reset} className="btn btn-quiet">
              {t.training.restart}
            </button>
          )}
        </div>
        </div>
        <div className="mt-6">
          <Traces twin={twin} hour={hour} hints={done} />
        </div>
      </section>
      {done && <Correction twin={twin} answer={answer} />}
    </main>
  );
}
