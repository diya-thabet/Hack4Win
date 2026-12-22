"use client";

import { useWords } from "@/i18n/client";
import { adviceFor, SOURCE } from "@/lib/prevention";

export function Prevention({ file, title }: { file: { context: string; history: string }; title: string }) {
  const { t } = useWords();
  return (
    <section className="rounded-[20px] bg-sheet p-6 sm:p-8">
      <h2 className="text-2xl font-bold">{title}</h2>
      <ul className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-3">
        {adviceFor(file).map((topic) => (
          <li key={topic}>
            <h3 className="text-lg font-semibold">{t.prevention.topics[topic].title}</h3>
            <p className="mt-1">{t.prevention.topics[topic].text}</p>
            <a href={SOURCE[topic]} target="_blank" rel="noreferrer" className="text-sm text-ink-soft underline underline-offset-4">{t.proof.source}</a>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-ink-soft">{t.prevention.note}</p>
    </section>
  );
}
