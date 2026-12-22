"use client";

// A lesson for a class: three patients to judge, one frightened patient to
// answer, then the results. Nothing is saved.
import { useState } from "react";
import { useWords } from "@/i18n/client";
import { CASES, type Outcome } from "@/lib/training";
import { CaseStep } from "./CaseStep";
import { ListenStep, type Practice } from "./ListenStep";
import { Results } from "./Results";

const STEPS = CASES.length + 2;

export function Training() {
  const { t, fill } = useWords();
  const [step, setStep] = useState(0);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [practice, setPractice] = useState<Practice | null>(null);
  const next = () => {
    setStep(step + 1);
    window.scrollTo(0, 0);
  };

  function restart() {
    setStep(0);
    setOutcomes([]);
    setPractice(null);
  }

  return (
    <main className="mx-auto w-full max-w-[1400px] px-3 pb-12 sm:px-8">
      <p className="mb-3 px-2 font-medium text-ink-soft print:hidden">{fill(t.training.step, { n: step + 1, total: STEPS })}</p>
      {step < CASES.length && (
        <CaseStep
          key={step}
          number={step}
          onDone={(outcome) => {
            setOutcomes([...outcomes, outcome]);
            next();
          }}
        />
      )}
      {step === CASES.length && (
        <ListenStep
          onDone={(result) => {
            setPractice(result);
            next();
          }}
        />
      )}
      {step === CASES.length + 1 && <Results outcomes={outcomes} practice={practice} onRestart={restart} />}
    </main>
  );
}
