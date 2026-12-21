// Training debrief: the student, the twin and the hospital score side by side.
import { drivers } from "@/lib/explain";
import type { Twin } from "@/lib/twin";
import { verdict } from "@/lib/verdict";
import { Card } from "./Card";

export function Correction({ twin, answer }: { twin: Twin; answer: number | null }) {
  const atAlert = twin.points[twin.firstAlert];
  const times = [
    ["Vous", answer === null ? "—" : `${answer} h`],
    ["Jumeau numérique", `${twin.firstAlert} h`],
    ["Score NEWS2 (urgent)", `${twin.firstNews} h`],
  ];
  return (
    <Card>
      <h2 className="text-xl font-bold">Correction</h2>
      <p className="mt-1">{verdict(answer, twin.firstAlert, twin.firstNews)}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {times.map(([who, when]) => (
          <div key={who} className="rounded-xl bg-stone-100 p-4 dark:bg-white/5">
            <p className="text-sm text-stone-600 dark:text-stone-400">{who}</p>
            <p className="text-3xl font-bold">{when}</p>
          </div>
        ))}
      </div>
      <h3 className="mt-5 font-semibold">Ce que le jumeau a vu à {twin.firstAlert} h</h3>
      <ul className="list-disc pl-5 text-sm">
        {drivers(atAlert, twin).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
        À ce moment, le score NEWS2 était de {atAlert.news.total}. Question pour la classe : pourquoi comparer un patient à
        lui-même change-t-il la décision ? Et quels sont les risques d&apos;une alerte trop précoce ?
      </p>
    </Card>
  );
}
