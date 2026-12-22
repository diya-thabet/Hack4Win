"use client";

// Why the twin alerted, and what a clinician could do next.
import { useWords } from "@/i18n/client";
import type { Point, Twin } from "@/lib/twin";
import { Changes } from "./Changes";

export function AlertDetails({ point, twin }: { point: Point; twin: Twin }) {
  const { t } = useWords();
  return (
    <section className="grid gap-8 rounded-[20px] bg-alert-soft p-6 sm:p-8 md:grid-cols-2">
      <div>
        <h2 className="text-2xl font-bold">{t.twin.whatChanged}</h2>
        <Changes point={point} twin={twin} />
      </div>
      <div>
        <h2 className="text-2xl font-bold">{t.twin.whatToDo}</h2>
        <ul className="mt-3 space-y-2">
          {(twin.danger.length > 0 ? t.twin.dangerActions : t.twin.actions).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
