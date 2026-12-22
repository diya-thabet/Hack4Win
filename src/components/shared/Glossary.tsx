"use client";

import { useState } from "react";
import { useWords } from "@/i18n/client";
import { plain } from "@/lib/emergency";
import type { TermId } from "./Term";

const GROUPS: Record<"measures" | "tools" | "health", TermId[]> = {
  measures: ["pulse", "breathing", "temperature", "oxygen", "pressure", "vitals"],
  tools: ["habit", "twin", "news2", "anomaly", "saed", "empathy", "nurse", "eccs", "phq2"],
  health: ["samu", "complication", "infection", "hypertension", "diabetes", "pneumonia"],
};

export function Glossary() {
  const { t } = useWords();
  const [search, setSearch] = useState("");
  const { terms, groups } = t.glossary;
  const matches = (id: TermId) => plain(Object.values(terms[id]).join(" ")).includes(plain(search.trim()));
  const found = Object.entries(GROUPS).map(([group, ids]) => ({ group: group as keyof typeof GROUPS, ids: ids.filter(matches) }));

  return (
    <div>
      <h1 className="page-title">{t.glossary.title}</h1>
      <p className="mt-2 text-lg text-ink-soft">{t.glossary.intro}</p>
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t.glossary.search}
        aria-label={t.glossary.search}
        className="field mt-6 max-w-xl text-lg"
      />
      <div aria-live="polite">
        {found.every(({ ids }) => ids.length === 0) && <p className="mt-8 text-lg">{t.glossary.none}</p>}
        {found.map(
          ({ group, ids }) =>
            ids.length > 0 && (
              <section key={group} className="mt-10">
                <h2 className="text-2xl font-bold">{groups[group]}</h2>
                <dl className="mt-3 divide-y divide-line border-y border-line">
                  {ids.map((id) => (
                    <div key={id} className="grid gap-x-10 gap-y-1 py-4 md:grid-cols-[14rem_1fr]">
                      <dt className="text-lg font-semibold">{terms[id].term}</dt>
                      <dd className="max-w-[70ch]">
                        {terms[id].text}
                        <span className="mt-1 block text-ink-soft">
                          {t.glossary.example} : {terms[id].example}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ),
        )}
      </div>
    </div>
  );
}
