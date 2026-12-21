// Plain-French explanation built from the numbers, so it never invents anything.
import { KEYS, LABELS } from "./patient";
import type { Point, Twin } from "./twin";

export const format = (value: number) => value.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

/** Values far from this patient's normal, the furthest first. */
export function drivers(point: Point, twin: Twin) {
  return KEYS.filter((k) => Math.abs(point.z[k]) >= 2)
    .sort((a, b) => Math.abs(point.z[b]) - Math.abs(point.z[a]))
    .map((key) => {
      const usual = twin.stats[key].mean;
      const now = point.vitals[key];
      const unit = LABELS[key].unit;
      return `${LABELS[key].name} : ${format(now)} ${unit} (habituellement ${format(Math.round(usual * 10) / 10)}), ${now > usual ? "en hausse" : "en baisse"}`;
    });
}

export const RECOMMENDATIONS = [
  "Recontrôler les constantes dans l'heure.",
  "Prévenir l'équipe soignante pour une évaluation clinique.",
  "Demander au patient s'il a de la fièvre, une douleur, ou une gêne pour respirer.",
];
