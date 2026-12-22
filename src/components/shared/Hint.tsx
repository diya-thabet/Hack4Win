"use client";

// The small "?" next to something that is not obvious. A word is explained by
// <Term>; an idea is explained here, with a link to the manual.
import { useWords } from "@/i18n/client";
import type { Dict } from "@/i18n";
import type { PageId } from "@/lib/guide";
import { Card } from "./Card";

export type HintId = keyof Dict["hints"]["items"];
const PAGE: Record<HintId, PageId> = {
  alert: "how", gauge: "file", race: "file", clock: "file", silent: "file", traces: "file", facts: "overview", links: "overview", decision: "overview",
  answers: "messages", report: "reports", assistant: "assistant", degrees: "box", boxCode: "box", invite: "patients", sensor: "patients",
  table: "how", changed: "patient", mood: "patient", practice: "training",
};

export function Hint({ id }: { id: HintId }) {
  const { t, to } = useWords();
  const { title, text } = t.hints.items[id];
  return (
    <Card title={title} className="hint" label={`${t.hints.label} : ${title}`} button="?">
      <span className="mt-2 block text-lg leading-relaxed">{text}</span>
      <a href={to(`/guide/${PAGE[id]}`)} target="_blank" rel="noreferrer" className="mt-3 block w-fit text-base font-semibold text-calm underline underline-offset-4">
        {t.hints.more}
      </a>
    </Card>
  );
}
