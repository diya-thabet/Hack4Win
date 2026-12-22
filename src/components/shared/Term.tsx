"use client";

// A medical word that explains itself when touched.
import { useWords } from "@/i18n/client";
import type { Dict } from "@/i18n";
import type { Key } from "@/lib/patient";
import { Card } from "./Card";

export type TermId = keyof Dict["glossary"]["terms"];
export const TERM_OF: Record<Key, TermId> = { hr: "pulse", rr: "breathing", temp: "temperature", spo2: "oxygen", sbp: "pressure" };

export function Term({ id, children }: { id: TermId; children: React.ReactNode }) {
  const { t } = useWords();
  const { term, text, example } = t.glossary.terms[id];
  return (
    <Card title={term} className="term" button={children}>
      <span className="mt-2 block text-lg">{text}</span>
      <span className="mt-3 block text-base text-ink-soft">
        {t.glossary.example} : {example}
      </span>
    </Card>
  );
}
