"use client";

import { useWords } from "@/i18n/client";
import { drivers } from "@/lib/explain";
import type { Point, Twin } from "@/lib/twin";
import { Term, TERM_OF } from "../shared/Term";

/** What moved: the value now, next to this patient's usual one. */
export function Changes({ point, twin }: { point: Point; twin: Twin }) {
  const { t, n, fill } = useWords();
  return (
    <ul className="mt-3 space-y-2">
      {drivers(point, twin).map(({ key, now, usual }) => (
        <li key={key}>
          <Term id={TERM_OF[key]}>{t.vitals[key].name}</Term>{" "}
          <strong className="tabular-nums">
            <bdi dir="ltr">
              {n(now)} {t.vitals[key].unit}
            </bdi>
          </strong>{" "}
          <span className="text-ink-soft">({fill(t.twin.usually, { n: n(usual) })})</span>
        </li>
      ))}
    </ul>
  );
}
