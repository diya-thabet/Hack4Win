// Why the twin alerted, and what a clinician could do next.
import { drivers, RECOMMENDATIONS } from "@/lib/explain";
import type { Point, Twin } from "@/lib/twin";
import { Card } from "./Card";

function List({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div>
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-2 list-disc pl-5 text-sm">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

export function AlertDetails({ point, twin }: { point: Point; twin: Twin }) {
  return (
    <Card className="grid gap-5 md:grid-cols-2">
      <List title="Ce qui a changé pour ce patient" lines={drivers(point, twin)} />
      <List title="À faire (le médecin décide)" lines={RECOMMENDATIONS} />
    </Card>
  );
}
