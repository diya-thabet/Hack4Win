"use client";

// The idea of the app in one gesture: the same pulse, normal for one person
// and unusual for the other.
import { useMemo, useState } from "react";
import { useWords } from "@/i18n/client";
import type { Dict } from "@/i18n";
import { DEMO_PATIENTS } from "@/lib/roster";
import { FAR, buildTwin } from "@/lib/twin";
import { Epicure } from "../shared/Epicure";

const PEOPLE = ["hedi", "youssef"] as const;

function headline(calm: boolean[], words: Dict["home"]) {
  if (calm[0]) return words.onlyHedi;
  return calm[1] ? words.onlyYoussef : words.neither;
}

export function SamePulse() {
  const { t, fill, n } = useWords();
  const [pulse, setPulse] = useState(62);
  const habits = useMemo(() => PEOPLE.map((id) => buildTwin(DEMO_PATIENTS.find((p) => p.id === id)?.scenario).stats.hr), []);
  const calm = habits.map(({ mean, sd }) => Math.abs(pulse - mean) < FAR * sd);

  return (
    <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <h1 className="text-[clamp(2.3rem,4.4vw,4.2rem)] leading-[1.04] font-extrabold tracking-tight tabular-nums rtl:leading-[1.3] rtl:tracking-normal">
          {fill(t.home.beats, { n: pulse })} {headline(calm, t.home)}
        </h1>
        <p className="mt-6 max-w-[52ch] text-lg text-ink-soft">{t.home.intro}</p>
        <label className="mt-8 block max-w-xl">
          <span className="font-semibold">{t.home.slider}</span>
          <input type="range" dir="ltr" min={40} max={110} value={pulse} onChange={(event) => setPulse(Number(event.target.value))} className="slider mt-1" />
        </label>
      </div>
      <div className="flex justify-center gap-6 sm:gap-10">
        {PEOPLE.map((person, i) => (
          <figure key={person} className="w-full max-w-64 text-center">
            <Epicure calm={calm[i]} pulse={pulse} className="w-full" title={calm[i] ? t.home.laughs : t.home.worried} />
            <figcaption className="mt-5">
              <span className="carved block text-2xl font-bold">{t.home[person]}</span>
              <span className="block text-ink-soft">{t.home[`${person}About`]}</span>
              <span className="block text-ink-soft">{fill(t.home.habit, { n: n(Math.round(habits[i].mean)) })}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
