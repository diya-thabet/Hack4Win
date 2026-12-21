"use client";

// Training debrief: the student, the twin and the hospital score on one clock.
import { useEffect, useRef } from "react";
import { drivers } from "@/lib/explain";
import type { Twin } from "@/lib/twin";
import { verdict } from "@/lib/verdict";
import { Epicure } from "./Epicure";
import { Race } from "./Race";

export function Correction({ twin, answer }: { twin: Twin; answer: number | null }) {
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
        <h2 className="max-w-[28ch] text-3xl leading-tight font-extrabold">{verdict(answer, twin.firstAlert, twin.firstNews)}</h2>
      </div>
      <Race twin={twin} hour={twin.points.length - 1} student={answer} />
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <h3 className="text-xl font-bold">Ce que le jumeau a vu à {twin.firstAlert} h</h3>
          <ul className="mt-3 space-y-2">
            {drivers(atAlert, twin).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-3 text-ink-soft">À ce moment, le score de l&apos;hôpital était encore de {atAlert.news.total}.</p>
        </div>
        <div>
          <h3 className="text-xl font-bold">À discuter en classe</h3>
          <p className="mt-3">Pourquoi comparer un patient à lui-même change-t-il la décision ?</p>
          <p className="mt-2">Quels sont les risques d&apos;une alerte trop précoce ?</p>
        </div>
      </div>
    </section>
  );
}
