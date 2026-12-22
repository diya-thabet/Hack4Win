"use client";

// A button that opens a small card over the page. The browser handles Escape,
// the click outside and the focus.
import { useId } from "react";
import { useWords } from "@/i18n/client";

type Props = { title: string; className: string; label?: string; button: React.ReactNode; children: React.ReactNode };

export function Card({ title, className, label, button, children }: Props) {
  const { t } = useWords();
  const card = useId();
  return (
    <>
      <button type="button" popoverTarget={card} aria-label={label} className={className}>
        {button}
      </button>
      <span popover="auto" id={card} role="dialog" aria-label={title} className="term-card">
        <span className="carved block text-2xl leading-tight font-bold">{title}</span>
        {children}
        <button type="button" popoverTarget={card} popoverTargetAction="hide" className="btn btn-quiet mt-5 text-base">
          {t.common.close}
        </button>
      </span>
    </>
  );
}
