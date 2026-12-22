// The patient's usual zone, and where the value is now.
import { gaugePosition, GAUGE_STEP, level } from "@/lib/reading";
import { FAR } from "@/lib/twin";

export function Gauge({ z }: { z: number }) {
  const half = FAR * GAUGE_STEP;
  return (
    <div dir="ltr" className="relative h-4" aria-hidden>
      <div className="absolute inset-x-0 top-1.5 h-1 rounded-full bg-line" />
      <div className="absolute top-0.5 h-3 rounded-full bg-calm/35" style={{ left: `${50 - half}%`, width: `${2 * half}%` }} />
      <div
        className={`absolute top-0 size-4 -translate-x-1/2 rounded-full border-[3px] border-sheet transition-[left,background-color] duration-300 ${
          level(z) === "usual" ? "bg-calm" : "bg-alert"
        }`}
        style={{ left: `${gaugePosition(z)}%` }}
      />
    </div>
  );
}
