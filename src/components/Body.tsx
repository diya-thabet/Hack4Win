// The visual "twin": a simple body; parts light up when they leave the usual range.
import type { Point } from "@/lib/twin";

export function Body({ point }: { point: Point }) {
  const tone = (far: boolean) => (far ? "#f59e0b" : "#84cc16");
  const far = (z: number) => Math.abs(z) >= 2;

  return (
    <svg viewBox="0 0 160 300" className="mx-auto h-72" role="img" aria-label="Jumeau numérique du patient">
      <g className="fill-stone-200 dark:fill-stone-800" stroke="#78716c" strokeWidth="2">
        <circle cx="80" cy="34" r="24" />
        <path d="M58 64h44q22 4 26 30l12 70q-8 8-17 2l-15-58v62l-6 118q-12 8-20 0l-2-92-2 92q-8 8-20 0l-6-118v-62l-15 58q-9 6-17-2l12-70q4-26 26-30z" />
      </g>
      <circle cx="80" cy="34" r="9" fill={tone(far(point.z.temp))}>
        <title>Température</title>
      </circle>
      <g fill={tone(far(point.z.rr) || far(point.z.spo2))} opacity="0.85">
        <title>Poumons : respiration et oxygène</title>
        <ellipse cx="66" cy="102" rx="10" ry="19" />
        <ellipse cx="94" cy="102" rx="10" ry="19" />
      </g>
      <path d="M80 122c-14-9-15-22-7-23q5-1 7 5q2-6 7-5c8 1 7 14-7 23z" fill={tone(far(point.z.hr) || far(point.z.sbp))}>
        <title>Cœur : pouls et tension</title>
      </path>
    </svg>
  );
}
