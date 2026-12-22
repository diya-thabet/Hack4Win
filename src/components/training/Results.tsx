"use client";

import { Check, X } from "lucide-react";
import { useWords } from "@/i18n/client";
import { EMPATHIC } from "@/lib/empathy";
import { CASES, isGood, type Outcome } from "@/lib/training";
import { Epicure } from "../shared/Epicure";
import type { Practice } from "./ListenStep";

export function Results({ outcomes, practice, onRestart }: { outcomes: Outcome[]; practice: Practice | null; onRestart: () => void }) {
  const { t, fill } = useWords();
  const words = t.training.results;
  const heard = practice !== null && practice.level >= EMPATHIC;
  const good = outcomes.filter(isGood).length + (heard ? 1 : 0);
  const missed = outcomes.filter((outcome) => outcome === "missed" || outcome === "late").length;
  const falseAlarms = outcomes.filter((outcome) => outcome === "falseAlarm").length;
  const rows = [
    ...CASES.map(({ id }, i) => ({ name: t.training.cases[id].name, text: t.training.outcomes[outcomes[i]], ok: isGood(outcomes[i]) })),
    { name: words.listening, text: practice ? fill(t.listen.level, { n: practice.level }) : "", ok: heard },
  ];
  return (
    <section className="rounded-[28px] bg-sheet p-6 sm:p-10">
      <div className="flex flex-wrap items-center gap-6">
        <Epicure calm={good >= rows.length - 1} className="size-28 shrink-0" />
        <div>
          <h1 className="page-title">{fill(words.title, { n: good, total: rows.length })}</h1>
          <p className="mt-2 text-lg">
            {fill(words.missed, { n: missed })} {fill(words.falseAlarms, { n: falseAlarms })}
          </p>
        </div>
      </div>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {rows.map(({ name, text, ok }) => {
          const Icon = ok ? Check : X;
          return (
            <li key={name} className="grid items-center gap-x-6 gap-y-1 py-4 sm:grid-cols-[2rem_18rem_1fr]">
              <Icon className={`size-6 ${ok ? "text-calm" : "text-alert"}`} aria-hidden />
              <span className="font-semibold">{name}</span>
              <span>{text}</span>
            </li>
          );
        })}
      </ul>
      <h2 className="mt-8 text-2xl font-bold">{t.training.discuss}</h2>
      <ol className="mt-3 list-decimal space-y-2 ps-6 text-lg">
        {t.training.questions.map((question) => <li key={question}>{question}</li>)}
      </ol>
      <p className="mt-6 text-sm text-ink-soft">{words.note}</p>
      <div className="mt-5 flex flex-wrap gap-3 print:hidden">
        <button onClick={() => window.print()} className="btn btn-main">{words.print}</button>
        <button onClick={onRestart} className="btn btn-quiet">{t.training.restart}</button>
      </div>
    </section>
  );
}
