"use client";

import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Assistant } from "@/components/Assistant";
import { Body } from "@/components/Body";
import { Chart } from "@/components/Chart";
import { Header } from "@/components/Header";
import { drivers, RECOMMENDATIONS } from "@/lib/explain";
import { KEYS, LABELS, PATIENT } from "@/lib/patient";
import { buildTwin } from "@/lib/twin";

export default function Home() {
  const twin = useMemo(() => buildTwin(), []);
  const [hour, setHour] = useState(0);
  const [running, setRunning] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const point = twin.points[hour];
  const alerted = twin.firstAlert >= 0 && hour >= twin.firstAlert;
  const last = twin.points.length - 1;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      const next = Math.min(hour + 1, last);
      setHour(next);
      // Pause when the twin first alerts, so the presenter can explain.
      if (next === twin.firstAlert || next === last) setRunning(false);
    }, 350);
    return () => clearTimeout(timer);
  }, [running, hour, last, twin.firstAlert]);

  function reset() {
    setRunning(false);
    setHour(0);
    setMessages([]);
  }

  return (
    <div className="flex flex-1 flex-col bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
      <Header />
      <main className="mx-auto grid w-full max-w-7xl gap-5 p-5 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-4">
          <section className="rounded-2xl border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 p-5">
            <h1 className="text-xl font-bold">{PATIENT.name}</h1>
            <p className="text-sm text-stone-700 dark:text-stone-300">
              {PATIENT.age} ans, {PATIENT.city}
            </p>
            <p className="mt-2 text-sm">{PATIENT.context}</p>
            <p className="text-sm text-stone-600 dark:text-stone-400">{PATIENT.history}</p>
            <Body point={point} />
            <p className="text-center text-xs text-stone-500 dark:text-stone-400">Patient fictif, données simulées</p>
          </section>
        </aside>

        <div className="space-y-4">
          <section
            aria-live="polite"
            className={`rounded-2xl border-2 p-5 ${
              alerted
                ? "border-amber-500 bg-amber-100 dark:bg-amber-500/15"
                : "border-lime-600/50 bg-lime-50 dark:bg-lime-500/10"
            }`}
          >
            <p className="text-2xl font-bold sm:text-3xl">
              {alerted ? "⚠ Attention : son état change" : "✓ Tout est comme d'habitude"}
            </p>
            <p className="mt-1 text-stone-700 dark:text-stone-300">
              {alerted
                ? "Plusieurs mesures s'éloignent de ses valeurs habituelles. Un soignant doit vérifier."
                : "Appuyez sur « Simuler une complication » pour voir ce qui se passe quand son état se dégrade."}
            </p>
          </section>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setRunning(!running)}
              disabled={hour === last}
              className="rounded-full bg-orange-700 text-white px-6 py-3 text-lg font-semibold hover:bg-orange-600 disabled:opacity-40"
            >
              {running ? "❚❚ Pause" : hour === 0 ? "▶ Simuler une complication" : "▶ Continuer"}
            </button>
            <button
              onClick={reset}
              className="rounded-full border border-stone-300 dark:border-white/15 px-5 py-3 hover:bg-stone-200 dark:hover:bg-white/10"
            >
              Recommencer
            </button>
            <label className="flex min-w-48 flex-1 items-center gap-3 text-stone-700 dark:text-stone-300 tabular-nums">
              <progress value={hour} max={last} className="h-2 w-full accent-orange-700" />
              <span className="whitespace-nowrap">{hour} h écoulées</span>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 p-5">
              <h2 className="font-semibold">Méthode habituelle de l&apos;hôpital</h2>
              <p className="text-sm text-stone-600 dark:text-stone-400">Mêmes limites pour les adultes en général (score NEWS2)</p>
              <p className={`mt-2 text-2xl font-bold ${point.news.urgent ? "text-red-700 dark:text-red-400" : "text-lime-700 dark:text-lime-400"}`}>
                {point.news.urgent ? "Alerte urgente" : "Pas d'alerte urgente"}
              </p>
              <p className="text-sm tabular-nums">Score : {point.news.total} (plus il est haut, plus c&apos;est inquiétant)</p>
            </section>
            <section
              className={`rounded-2xl border p-5 ${
                alerted ? "border-amber-500 bg-amber-100 dark:bg-amber-500/15" : "border-stone-200 dark:border-white/10 bg-white dark:bg-white/5"
              }`}
            >
              <h2 className="font-semibold">Jumeau numérique</h2>
              <p className="text-sm text-stone-600 dark:text-stone-400">Compare le patient à ses propres habitudes</p>
              <p className={`mt-2 text-2xl font-bold ${alerted ? "text-amber-800 dark:text-amber-300" : "text-lime-700 dark:text-lime-400"}`}>
                {alerted ? "Alerte" : "Pas d'alerte"}
              </p>
              <p className="text-sm">{alerted ? `Déclenchée après ${twin.firstAlert} h` : "Surveillance en cours"}</p>
            </section>
          </div>

          {alerted && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="grid gap-5 rounded-2xl border border-amber-400/60 p-5 md:grid-cols-2"
            >
              <div>
                <h2 className="font-semibold">Ce qui a changé pour lui</h2>
                <ul className="mt-2 list-disc pl-5 text-sm">
                  {drivers(point, twin).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="font-semibold">À faire (le médecin décide)</h2>
                <ul className="mt-2 list-disc pl-5 text-sm">
                  {RECOMMENDATIONS.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <button
                  onClick={() =>
                    setMessages((m) => [...m, `Heure ${hour} — Alerte pour ${PATIENT.name}. ${drivers(point, twin).join(" ; ")}.`])
                  }
                  className="mt-3 rounded-full bg-orange-700 text-white px-5 py-2 text-sm font-semibold hover:bg-orange-600"
                >
                  Envoyer au médecin
                </button>
              </div>
              {messages.map((message, i) => (
                <p key={i} className="rounded-xl bg-white dark:bg-white/5 p-3 text-sm md:col-span-2">
                  {message} <span className="text-stone-500 dark:text-stone-400">(envoi simulé)</span>
                </p>
              ))}
            </motion.section>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {KEYS.map((key) => (
              <Chart key={key} name={key} twin={twin} hour={hour} />
            ))}
          </div>

          <Assistant />

          <details className="rounded-2xl border border-stone-200 dark:border-white/10 bg-white dark:bg-white/5 p-5 text-sm">
            <summary className="cursor-pointer font-semibold">Comprendre les termes</summary>
            <dl className="mt-3 space-y-1">
              {KEYS.map((key) => (
                <div key={key}>
                  <dt className="inline font-medium">{LABELS[key].name} : </dt>
                  <dd className="inline text-stone-700 dark:text-stone-300">{LABELS[key].help}</dd>
                </div>
              ))}
              <div>
                <dt className="inline font-medium">NEWS2 : </dt>
                <dd className="inline text-stone-700 dark:text-stone-300">score qui donne des points quand une mesure sort des limites prévues pour les adultes.</dd>
              </div>
              <div>
                <dt className="inline font-medium">Isolation Forest : </dt>
                <dd className="inline text-stone-700 dark:text-stone-300">méthode d&apos;apprentissage automatique qui repère une mesure inhabituelle par rapport aux journées normales du patient.</dd>
              </div>
            </dl>
          </details>
        </div>
      </main>
    </div>
  );
}
