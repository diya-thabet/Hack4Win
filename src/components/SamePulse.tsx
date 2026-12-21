"use client";

// The idea of the app in one gesture: the same pulse, normal for one person
// and unusual for the other.
import { useMemo, useState } from "react";
import { format } from "@/lib/explain";
import { PATIENTS } from "@/lib/roster";
import { FAR, buildTwin } from "@/lib/twin";
import { Epicure } from "./Epicure";

const PEOPLE = [
  { id: "hedi", name: "Hédi", about: "67 ans, ancien fumeur" },
  { id: "youssef", name: "Youssef", about: "29 ans, sportif" },
];

function headline(calm: boolean[]) {
  if (calm[0]) return "Normal pour Hédi, inhabituel pour Youssef.";
  if (calm[1]) return "Normal pour Youssef, inhabituel pour Hédi.";
  return "Inhabituel pour Hédi comme pour Youssef.";
}

export function SamePulse() {
  const [pulse, setPulse] = useState(62);
  const habits = useMemo(
    () => PEOPLE.map(({ id }) => buildTwin(PATIENTS.find((p) => p.id === id)?.scenario).stats.hr),
    [],
  );
  const calm = habits.map(({ mean, sd }) => Math.abs(pulse - mean) < FAR * sd);

  return (
    <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <h1 className="text-[clamp(2.3rem,4.4vw,4.2rem)] leading-[1.04] font-extrabold tracking-tight">
          <span className="tabular-nums">{pulse}</span> battements par minute. {headline(calm)}
        </h1>
        <p className="mt-6 max-w-[52ch] text-lg text-ink-soft">
          Chaque corps a ses habitudes. Notre jumeau numérique apprend celles d&apos;un patient, puis prévient le médecin
          quand elles changent.
        </p>
        <label className="mt-8 block max-w-xl">
          <span className="font-semibold">Faites varier le pouls</span>
          <input
            type="range"
            min={40}
            max={110}
            value={pulse}
            onChange={(event) => setPulse(Number(event.target.value))}
            className="slider mt-1"
          />
        </label>
      </div>
      <div className="flex justify-center gap-6 sm:gap-10">
        {PEOPLE.map((person, i) => (
          <figure key={person.id} className="w-full max-w-64 text-center">
            <Epicure calm={calm[i]} pulse={pulse} className="w-full" title={calm[i] ? "Épicure rit" : "Épicure ne rit plus"} />
            <figcaption className="mt-5">
              <span className="carved block text-2xl font-bold">{person.name}</span>
              <span className="block text-ink-soft">{person.about}</span>
              <span className="block text-ink-soft">Son habitude : {format(Math.round(habits[i].mean))}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
