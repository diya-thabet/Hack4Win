// The hospital score beside the twin: the heart of the demo.
import type { Point } from "@/lib/twin";
import { Card } from "./Card";

const GOOD = "text-lime-700 dark:text-lime-400";

export function Comparison({ point, alertHour }: { point: Point; alertHour: number | null }) {
  const { urgent, total } = point.news;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card>
        <h2 className="font-semibold">Méthode habituelle de l&apos;hôpital</h2>
        <p className="text-sm text-stone-600 dark:text-stone-400">Mêmes limites pour les adultes en général (score NEWS2)</p>
        <p className={`mt-2 text-2xl font-bold ${urgent ? "text-red-700 dark:text-red-400" : GOOD}`}>
          {urgent ? "Alerte urgente" : "Pas d'alerte urgente"}
        </p>
        <p className="text-sm tabular-nums">Score : {total} (plus il est haut, plus c&apos;est inquiétant)</p>
      </Card>
      <Card alert={alertHour !== null}>
        <h2 className="font-semibold">Jumeau numérique</h2>
        <p className="text-sm text-stone-600 dark:text-stone-400">Compare le patient à ses propres habitudes</p>
        <p className={`mt-2 text-2xl font-bold ${alertHour === null ? GOOD : "text-amber-800 dark:text-amber-300"}`}>
          {alertHour === null ? "Pas d'alerte" : "Alerte"}
        </p>
        <p className="text-sm">{alertHour === null ? "Surveillance en cours" : `Déclenchée après ${alertHour} h`}</p>
      </Card>
    </div>
  );
}
