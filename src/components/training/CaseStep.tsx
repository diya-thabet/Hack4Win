"use client";

import { useEffect, useMemo, useState } from "react";
import { useWords } from "@/i18n/client";
import { CASES, isGood, outcomeOf, type Outcome } from "@/lib/training";
import { buildTwin, type Twin } from "@/lib/twin";
import { Epicure } from "../shared/Epicure";
import { Hint } from "../shared/Hint";
import { Changes } from "../twin/Changes";
import { Race } from "../twin/Race";
import { Traces } from "../twin/Traces";

const HOUR_MS = 400; // slower than the doctor's screen: time to think

function Correction({ number, twin, answer, onDone }: { number: number; twin: Twin; answer: number | null; onDone: (outcome: Outcome) => void }) {
  const { t, fill } = useWords();
  const { id, ill } = CASES[number];
  const outcome = outcomeOf(answer, ill, twin);
  const atAlert = twin.points[twin.firstAlert];
  return (
    <section role="status" className="grid gap-x-12 gap-y-6 rounded-[28px] bg-sheet p-6 sm:p-8 lg:grid-cols-2">
      <div>
        <div className="flex items-center gap-5">
          <Epicure calm={isGood(outcome)} className="size-20 shrink-0" />
          <h2 className="text-3xl leading-tight font-extrabold">{t.training.outcomes[outcome]}</h2>
        </div>
        <p className="mt-4 text-lg">{t.training.cases[id].lesson}</p>
        <button onClick={() => onDone(outcome)} className="btn btn-main mt-5 text-lg">
          {number === CASES.length - 1 ? t.training.toListen : t.training.next}
        </button>
      </div>
      <div>
        <Race twin={twin} hour={twin.points.length - 1} student={answer} />
        {atAlert && (
          <details className="mt-4">
            <summary className="font-semibold">{fill(t.training.seen, { n: twin.firstAlert })}</summary>
            <Changes point={atAlert} twin={twin} />
            <p className="mt-3 text-ink-soft">{fill(t.training.scoreThen, { n: atAlert.news.total })}</p>
          </details>
        )}
      </div>
    </section>
  );
}

export function CaseStep({ number, onDone }: { number: number; onDone: (outcome: Outcome) => void }) {
  const { t, fill } = useWords();
  const { id, scenario } = CASES[number];
  const twin = useMemo(() => buildTwin(scenario), [scenario]);
  const [hour, setHour] = useState(0);
  const [running, setRunning] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [asked, setAsked] = useState<number | null>(null);
  const last = twin.points.length - 1;
  const done = answer !== null || hour === last;
  const words = t.training.cases[id];
  // Before anything happens, every patient says the same.
  const says = asked !== null && asked >= (scenario.effort?.from ?? 0) ? words.says : t.training.fine;

  useEffect(() => {
    if (!running || done) return;
    const timer = setTimeout(() => setHour((h) => Math.min(h + 1, last)), HOUR_MS);
    return () => clearTimeout(timer);
  }, [running, hour, done, last]);

  return (
    <div className="space-y-4">
      {done && <Correction number={number} twin={twin} answer={answer} onDone={onDone} />}
      <section className="film rounded-[28px] p-5 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <h1 className="text-[clamp(1.6rem,3vw,2.6rem)] leading-tight font-extrabold">{done ? t.training.whole : t.training.title} {!done && <Hint id="practice" />}</h1>
            <p className="mt-2 max-w-[62ch] text-lg text-ink-soft">{words.story}</p>
          </div>
          {!done && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="carved me-3 text-4xl font-bold tabular-nums">{fill(t.common.hours, { n: hour })}</span>
              {hour === 0 ? (
                <button onClick={() => setRunning(true)} disabled={running} className="btn btn-main text-lg">{t.training.start}</button>
              ) : (
                <>
                  <button onClick={() => setAnswer(hour)} className="btn btn-main text-lg">{t.training.alert}</button>
                  <button
                    onClick={() => {
                      setRunning(false);
                      setAsked(hour);
                    }}
                    className="btn btn-quiet"
                  >
                    {t.training.ask}
                  </button>
                  <button onClick={() => setRunning(!running)} className="btn btn-quiet">{running ? t.twin.pause : t.twin.resume}</button>
                </>
              )}
            </div>
          )}
        </div>
        {asked !== null && !done && (
          <p role="status" className="bubble bubble-theirs mt-4 text-lg">
            {fill(t.training.answers, { n: asked })} « {says} »
          </p>
        )}
        <div className="mt-4">
          <Traces twin={twin} hour={done ? last : hour} hints={done} />
        </div>
      </section>
    </div>
  );
}
