"use client";

// A medical word that explains itself when touched.
import { useId } from "react";
import { useWords } from "@/i18n/client";
import type { Dict } from "@/i18n";
import type { Key } from "@/lib/patient";

export type TermId = keyof Dict["glossary"]["terms"];
export const TERM_OF: Record<Key, TermId> = { hr: "pulse", rr: "breathing", temp: "temperature", spo2: "oxygen", sbp: "pressure" };

export function Term({ id, children }: { id: TermId; children: React.ReactNode }) {
  const { t } = useWords();
  const popover = useId();
  const { term, text, example } = t.glossary.terms[id];
  return (
    <>
      <button type="button" popoverTarget={popover} className="term">
        {children}
      </button>
      <span popover="auto" id={popover} role="dialog" aria-label={term} className="term-card">
        <span className="carved block text-2xl font-bold">{term}</span>
        <span className="mt-2 block text-lg">{text}</span>
        <span className="mt-3 block text-ink-soft">
          {t.glossary.example} : {example}
        </span>
        <button type="button" popoverTarget={popover} popoverTargetAction="hide" className="btn btn-quiet mt-5">
          {t.common.close}
        </button>
      </span>
    </>
  );
}
