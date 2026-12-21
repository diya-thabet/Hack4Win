// The doctor's list: patients needing attention come first.
import type { Ranked } from "@/lib/roster";

export type Row = Ranked & { name: string; context: string };

export function PatientList({ rows, selected, onSelect }: { rows: Row[]; selected: string; onSelect: (id: string) => void }) {
  return (
    <nav aria-label="Patients suivis">
      <ul className="flex gap-3 overflow-x-auto pb-1">
        {rows.map((row) => (
          <li key={row.id} className="min-w-56 flex-1">
            <button
              onClick={() => onSelect(row.id)}
              aria-current={row.id === selected}
              className={`h-full w-full rounded-2xl border p-4 text-left transition active:scale-[.98] ${
                row.id === selected ? "border-orange-700 ring-2 ring-orange-700/40" : "border-stone-200 dark:border-white/10"
              } ${row.alerting ? "bg-amber-100 dark:bg-amber-500/15" : "bg-white dark:bg-white/5"}`}
            >
              <span className="block font-semibold">{row.name}</span>
              <span className="block text-xs text-stone-600 dark:text-stone-400">{row.context}</span>
              <span className={`mt-1 block text-sm font-semibold ${row.alerting ? "text-amber-800 dark:text-amber-300" : "text-lime-700 dark:text-lime-400"}`}>
                {row.alerting ? "⚠ À vérifier" : "✓ Comme d'habitude"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
