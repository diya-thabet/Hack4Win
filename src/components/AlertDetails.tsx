// Why the twin alerted, and what a clinician could do next.
import { drivers, RECOMMENDATIONS } from "@/lib/explain";
import type { Point, Twin } from "@/lib/twin";

function List({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div>
      <h2 className="text-2xl font-bold">{title}</h2>
      <ul className="mt-3 space-y-2">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

export function AlertDetails({ point, twin }: { point: Point; twin: Twin }) {
  return (
    <section className="grid gap-8 rounded-[20px] bg-alert-soft p-6 sm:p-8 md:grid-cols-2">
      <List title="Ce qui a changé" lines={drivers(point, twin)} />
      <List title="Ce que le médecin peut faire" lines={RECOMMENDATIONS} />
    </section>
  );
}
