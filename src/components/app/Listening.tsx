"use client";

// A mirror for the doctor: which emotions the patient showed, and how each one
// was answered. Seen by this doctor only, and never stored.
import { useState } from "react";
import { useWords } from "@/i18n/client";
import { EMPATHIC, MAX_LEVEL, type Moment } from "@/lib/empathy";
import type { Listening as Result } from "@/lib/listening";
import { post } from "@/lib/post";
import { Term } from "../shared/Term";

function Level({ level }: { level: number }) {
  const { t, fill } = useWords();
  return (
    <div className="mt-3">
      <div className="flex gap-1" aria-hidden>
        {Array.from({ length: MAX_LEVEL }, (_, i) => (
          <span key={i} className={`h-2 w-8 rounded-full ${i < level ? "bg-calm" : "bg-line"}`} />
        ))}
      </div>
      <p className={`mt-1 ${level >= EMPATHIC ? "font-semibold" : ""}`}>
        {fill(t.listen.level, { n: level })}. {t.listen.levels[level]}
      </p>
    </div>
  );
}

function MomentRow({ moment }: { moment: Moment }) {
  const { t } = useWords();
  return (
    <li className="grid gap-x-8 gap-y-2 py-5 md:grid-cols-2">
      <div>
        <p className="font-semibold first-letter:uppercase">{t.listen.emotions[moment.emotion]}</p>
        <p className="mt-1 text-lg" dir="auto">{moment.quote}</p>
      </div>
      <div>
        <p dir="auto" className={moment.reply ? "" : "font-semibold text-alert"}>{moment.reply ?? t.listen.noReply}</p>
        {moment.level !== null && <Level level={moment.level} />}
      </div>
    </li>
  );
}

export function Listening({ id }: { id: string }) {
  const { t, n, lang, fill } = useWords();
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const [result, setResult] = useState<Result | null>(null);

  async function run() {
    setState("busy");
    const answer = await post<Result>("/api/empathy", { patient: id, lang });
    if (answer) setResult(answer);
    setState(answer ? "idle" : "failed");
  }

  return (
    <section className="mt-8 rounded-[20px] bg-sheet p-6 sm:p-8">
      <h2 className="text-2xl font-bold"><Term id="empathy">{t.listen.title}</Term></h2>
      <p className="mt-2 max-w-[65ch] text-ink-soft">{t.listen.intro}</p>
      <button onClick={run} disabled={state === "busy"} className="btn btn-main mt-4">
        {state === "busy" ? `${t.listen.running}…` : t.listen.run}
      </button>
      {state === "failed" && <p role="alert" className="mt-2 text-alert">{t.errors.unavailable}</p>}
      {result && (
        <div aria-live="polite" className="mt-6">
          {result.moments.length === 0 && <p className="text-lg">{t.listen.none}</p>}
          {result.score.mean !== null && (
            <p className="text-2xl font-bold">
              {fill(t.listen.score, { n: result.score.empathic, total: result.score.answered })}
              <span className="block text-lg font-medium text-ink-soft">
                {fill(t.listen.mean, { n: n(Math.round(result.score.mean * 10) / 10) })} (<Term id="eccs">ECCS</Term>)
              </span>
            </p>
          )}
          {result.score.waiting > 0 && <p className="mt-2 font-semibold text-alert">{fill(t.listen.waiting, { n: result.score.waiting })}</p>}
          <ul className="mt-3 divide-y divide-line">{result.moments.map((moment) => <MomentRow key={moment.id} moment={moment} />)}</ul>
          <p className="mt-3 rounded-[14px] bg-calm-soft p-4">
            <strong>{t.listen.advice}.</strong> {result.advice}
          </p>
          <p className="mt-3 text-sm text-ink-soft">{result.source === "live" ? t.listen.ai : t.listen.rules}</p>
        </div>
      )}
    </section>
  );
}
