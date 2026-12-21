// The doctor's patients: each face says how that person is doing.
import type { Ranked } from "@/lib/roster";
import { Epicure } from "./Epicure";

export type Row = Ranked & { name: string; context: string };

export function PatientTabs({ rows, selected, onSelect }: { rows: Row[]; selected: string; onSelect: (id: string) => void }) {
  return (
    <nav aria-label="Patients suivis">
      <ul className="grid gap-2 md:grid-cols-3">
        {rows.map((row) => (
          <li key={row.id}>
            <button
              onClick={() => onSelect(row.id)}
              aria-current={row.id === selected}
              className="flex w-full items-center gap-4 rounded-[14px] px-4 py-2 text-left transition-colors hover:bg-sheet aria-[current=true]:bg-sheet"
            >
              <Epicure calm={!row.alerting} className="size-12 shrink-0" />
              <span>
                <span className="block text-lg font-bold">{row.name}</span>
                <span className={row.alerting ? "font-semibold text-alert" : "text-ink-soft"}>
                  {row.alerting ? "À vérifier maintenant" : "Comme d'habitude"}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
