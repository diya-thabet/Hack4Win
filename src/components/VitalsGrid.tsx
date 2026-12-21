import { KEYS } from "@/lib/patient";
import type { Twin } from "@/lib/twin";
import { Chart } from "./Chart";

export function VitalsGrid({ twin, hour, hints = true }: { twin: Twin; hour: number; hints?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {KEYS.map((key) => (
        <Chart key={key} name={key} twin={twin} hour={hour} hints={hints} />
      ))}
    </div>
  );
}
