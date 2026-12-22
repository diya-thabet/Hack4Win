"use client";

// Our results, including the bad ones, and the published methods we follow.
import { useState } from "react";
import { useWords } from "@/i18n/client";
import { Hint } from "../shared/Hint";
import { CASES, evaluate, METHODS, type Case, type Result } from "@/lib/evaluate";

const SOURCES = {
  news2: "https://www.rcp.ac.uk/media/umzn4ntq/news2_additional-guidance-002-_0.pdf",
  saed: "https://www.has-sante.fr/jcms/c_1776178",
  nurse: "https://www.vitaltalk.org/guides/responding-to-emotion-respecting",
  eccs: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6884685",
  phq2: "https://pubmed.ncbi.nlm.nih.gov/14583691/",
} as const;
const QUICK = 50; // fast enough to run in front of someone
const NAMES = Object.keys(CASES) as Case[];

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold">{title}</h2>
      <ul className="mt-3 max-w-[70ch] list-disc space-y-2 ps-6 text-lg">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </section>
  );
}

export function Evaluation({ first, patients }: { first: Record<Case, Result>; patients: number }) {
  const { t, fill } = useWords();
  const [results, setResults] = useState(first);
  const [count, setCount] = useState(patients);
  const [progress, setProgress] = useState<number | null>(null);
  const { proof } = t;

  async function repeat() {
    setCount(QUICK);
    const seed = Math.floor(Math.random() * 1e9);
    for (const [i, name] of NAMES.entries()) {
      setProgress(Math.round((100 * i) / NAMES.length));
      await new Promise((resolve) => setTimeout(resolve, 30)); // lets the screen show the progress
      const result = evaluate(name, QUICK, seed);
      setResults((current) => ({ ...current, [name]: result }));
    }
    setProgress(null);
  }

  return (
    <div>
      <h1 className="page-title">{proof.title}</h1>
      <p className="mt-2 max-w-[65ch] text-lg text-ink-soft">{proof.intro}</p>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">{proof.twinTitle} <Hint id="table" /></h2>
        <p className="mt-1 max-w-[65ch] text-lg">{proof.twinText}</p>
        <div className="mt-5 overflow-x-auto rounded-[20px] bg-sheet p-3 sm:p-6">
          <table className="w-full min-w-[42rem] text-start tabular-nums">
            <thead>
              <tr className="text-ink-soft">
                {[proof.caseName, proof.want, ...METHODS.map((method) => proof.methods[method])].map((name) => (
                  <th key={name} scope="col" className="p-3 text-start font-medium">{name}</th>
                ))}
              </tr>
            </thead>
            <tbody aria-live="polite">
              {NAMES.map((name) => (
                <tr key={name} className="border-t border-line">
                  <th scope="row" className="p-3 text-start font-semibold">{proof.cases[name]}</th>
                  <td className="p-3">{CASES[name].ill ? proof.all : proof.nobody}</td>
                  {METHODS.map((method) => {
                    const { percent, hour } = results[name][method];
                    const wrong = CASES[name].ill ? percent < 95 : percent > 5;
                    return (
                      <td key={method} className="p-3">
                        <span className={`text-xl font-bold ${wrong ? "text-alert" : ""}`}>{fill(proof.alerts, { n: percent })}</span>
                        {hour !== null && <span className="block text-sm text-ink-soft">{fill(proof.when, { n: hour })}</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button onClick={repeat} disabled={progress !== null} className="btn btn-main">
            {progress === null ? proof.run : fill(proof.running, { n: progress })}
          </button>
          <p className="max-w-[50ch] text-sm text-ink-soft">{fill(proof.tested, { n: count })}</p>
        </div>
      </section>

      <List title={proof.limitsTitle} items={proof.limits} />
      <List title={proof.safetyTitle} items={proof.safety} />

      <section className="mt-12">
        <h2 className="text-2xl font-bold">{proof.methodsTitle}</h2>
        <p className="mt-1 text-ink-soft">{proof.methodsText}</p>
        <dl className="mt-3 divide-y divide-line border-y border-line">
          {(Object.keys(SOURCES) as (keyof typeof SOURCES)[]).map((key) => (
            <div key={key} className="grid gap-x-10 gap-y-1 py-4 md:grid-cols-[8rem_1fr]">
              <dt className="text-lg font-semibold">{proof.protocols[key].name}</dt>
              <dd className="max-w-[70ch]">
                {proof.protocols[key].what}
                <span className="mt-1 block text-ink-soft">{proof.protocols[key].where}</span>
                <a href={SOURCES[key]} target="_blank" rel="noreferrer" className="underline underline-offset-4">{proof.source}</a>
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
