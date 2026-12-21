// The one box style used everywhere.
export function Card({ children, alert = false, className = "" }: { children: React.ReactNode; alert?: boolean; className?: string }) {
  const tone = alert
    ? "border-amber-500 bg-amber-100 dark:bg-amber-500/15"
    : "border-stone-200 bg-white dark:border-white/10 dark:bg-white/5";
  return <section className={`rounded-2xl border p-5 transition-colors duration-500 ${tone} ${className}`}>{children}</section>;
}

export const BUTTON =
  "rounded-full bg-orange-700 px-6 py-3 font-semibold text-white transition active:scale-95 hover:bg-orange-600 disabled:opacity-40";
export const BUTTON_QUIET =
  "rounded-full border border-stone-300 px-5 py-3 transition active:scale-95 hover:bg-stone-200 dark:border-white/15 dark:hover:bg-white/10";
