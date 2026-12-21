"use client";

// Training: the student watches the same case and says when they would alert.
import { useEffect, useMemo, useState } from "react";
import { Correction } from "@/components/Correction";
import { Header } from "@/components/Header";
import { VitalsGrid } from "@/components/VitalsGrid";
import { buildTwin } from "@/lib/twin";

export default function Training() {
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
    <div className="flex flex-1 flex-col bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
      <Header />
      <main className="mx-auto w-full max-w-6xl space-y-5 p-5">
        <div>
          <h1 className="text-2xl font-bold">Cas clinique : retour à domicile après une opération</h1>
          <p className="text-stone-700 dark:text-stone-300">
            À vous de jouer : auriez-vous vu le problème à temps ? Le patient est fictif.
          </p>
          <ol className="mt-3 flex flex-wrap gap-2 text-sm">
            {["1. Appuyez sur « Commencer »", "2. Observez les mesures", "3. Appuyez dès que vous êtes inquiet"].map((step) => (
              <li key={step} className="rounded-full border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-2">
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setRunning(!running)}
            disabled={done}
            className="rounded-full border border-stone-300 dark:border-white/15 px-5 py-3 hover:bg-stone-200 dark:hover:bg-white/10 disabled:opacity-40"
          >
            {running ? "Pause" : hour === 0 ? "Commencer" : "Continuer"}
          </button>
          <button
            onClick={() => setAnswer(hour)}
            disabled={done || hour === 0}
            className="rounded-full bg-orange-700 text-white px-6 py-3 text-lg font-semibold hover:bg-orange-600 disabled:opacity-40"
          >
            J&apos;alerterais maintenant
          </button>
          <button onClick={reset} className="rounded-full border border-stone-300 dark:border-white/15 px-5 py-3 hover:bg-stone-200 dark:hover:bg-white/10">
            Recommencer
          </button>
          <span className="text-stone-700 dark:text-stone-300 tabular-nums">{hour} h écoulées sur {last}</span>
        </div>

        <VitalsGrid twin={twin} hour={hour} hints={done} />

        {done && <Correction twin={twin} answer={answer} />}
      </main>
    </div>
  );
}
