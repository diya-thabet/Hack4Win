import { BUTTON, BUTTON_QUIET } from "./Card";

type Props = { hour: number; last: number; running: boolean; onToggle: () => void; onRestart: () => void };

export function Controls({ hour, last, running, onToggle, onRestart }: Props) {
  const label = running ? "❚❚ Pause" : hour === 0 ? "▶ Simuler une complication" : "▶ Continuer";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button onClick={onToggle} disabled={hour === last} className={`${BUTTON} text-lg`}>
        {label}
      </button>
      <button onClick={onRestart} className={BUTTON_QUIET}>
        Recommencer
      </button>
      <label className="flex min-w-48 flex-1 items-center gap-3 tabular-nums text-stone-700 dark:text-stone-300">
        <progress value={hour} max={last} className="h-2 w-full accent-orange-700" />
        <span className="whitespace-nowrap">{hour} h écoulées</span>
      </label>
    </div>
  );
}
