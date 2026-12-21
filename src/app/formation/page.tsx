"use client";

// Training: the student watches the same case and says when they would alert.
import { useEffect, useMemo, useState } from "react";
import { Chart } from "@/components/Chart";
import { Header } from "@/components/Header";
import { drivers } from "@/lib/explain";
import { KEYS } from "@/lib/patient";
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

  function verdict() {
    if (answer === null) return "Vous n'avez pas donné l'alerte.";
    if (answer < twin.firstAlert) return "Vous avez alerté avant le jumeau. Était-ce un signe clair, ou une intuition ?";
    if (answer === twin.firstAlert) return "Vous avez alerté à la même heure que le jumeau.";
    if (answer < twin.firstNews) return "Vous avez alerté après le jumeau, mais avant le score standard.";
    return "Vous avez alerté au moment du score standard, ou après.";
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

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {KEYS.map((key) => (
            <Chart key={key} name={key} twin={twin} hour={hour} hints={done} />
          ))}
        </div>

        {done && (
          <section role="status" className="rounded-2xl border border-amber-400/60 p-6">
            <h2 className="text-xl font-bold">Correction</h2>
            <p className="mt-1">{verdict()}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                ["Vous", answer === null ? "—" : `Heure ${answer}`],
                ["Jumeau numérique", `Heure ${twin.firstAlert}`],
                ["Score NEWS2 (urgent)", `Heure ${twin.firstNews}`],
              ].map(([who, when]) => (
                <div key={who} className="rounded-xl bg-white dark:bg-white/5 p-4">
                  <p className="text-sm text-stone-600 dark:text-stone-400">{who}</p>
                  <p className="text-3xl font-bold">{when}</p>
                </div>
              ))}
            </div>
            <h3 className="mt-5 font-semibold">Ce que le jumeau a vu à l&apos;heure {twin.firstAlert}</h3>
            <ul className="list-disc pl-5 text-sm">
              {drivers(twin.points[twin.firstAlert], twin).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
              À ce moment, le score NEWS2 était de {twin.points[twin.firstAlert].news.total}. Question pour la classe : pourquoi
              comparer un patient à lui-même change-t-il la décision ? Et quels sont les risques d&apos;une alerte trop précoce ?
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
