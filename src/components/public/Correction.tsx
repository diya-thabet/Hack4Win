"use client";

// Training debrief: the student, the twin and the hospital score on one clock.
import { useEffect, useRef } from "react";
import { useWords } from "@/i18n/client";
import type { Twin } from "@/lib/twin";
import { verdict } from "@/lib/verdict";
import { Epicure } from "../shared/Epicure";
import { Changes } from "../twin/Changes";
import { Race } from "../twin/Race";

export function Correction({ twin, answer }: { twin: Twin; answer: number | null }) {
  const { t, fill } = useWords();
  const section = useRef<HTMLElement>(null);
  const atAlert = twin.points[twin.firstAlert];
  const inTime = answer !== null && answer < twin.firstNews;

  useEffect(() => {
    section.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <section ref={section} className="space-y-8 px-2">
      <div className="flex items-center gap-5">
        <Epicure calm={inTime} className="size-24 shrink-0" />
        <h2 className="max-w-[28ch] text-3xl leading-tight font-extrabold">{t.training.verdict[verdict(answer, twin.firstAlert, twin.firstNews)]}</h2>
      </div>
      <Race twin={twin} hour={twin.points.length - 1} student={answer} />
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <h3 className="text-xl font-bold">{fill(t.training.seen, { n: twin.firstAlert })}</h3>
          <Changes point={atAlert} twin={twin} />
          <p className="mt-3 text-ink-soft">{fill(t.training.scoreThen, { n: atAlert.news.total })}</p>
        </div>
        <div>
          <h3 className="text-xl font-bold">{t.training.discuss}</h3>
          {t.training.questions.map((question) => (
            <p key={question} className="mt-3">{question}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
