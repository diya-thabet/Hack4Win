import { KEYS, LABELS } from "@/lib/patient";
import { Card } from "./Card";

const TERMS = [
  ...KEYS.map((key) => [LABELS[key].name, LABELS[key].help]),
  ["NEWS2", "Score de l'hôpital : des points quand une mesure sort des limites prévues pour les adultes."],
  ["Jumeau numérique", "Copie informatique simplifiée du patient, qui connaît ses habitudes."],
  ["Isolation Forest", "Méthode d'apprentissage automatique qui repère des mesures inhabituelles pour ce patient."],
];

export function Glossary() {
  return (
    <Card className="text-sm">
      <details>
        <summary className="cursor-pointer font-semibold">Comprendre les termes</summary>
        <dl className="mt-3 space-y-1">
          {TERMS.map(([term, meaning]) => (
            <div key={term}>
              <dt className="inline font-medium">{term} : </dt>
              <dd className="inline text-stone-700 dark:text-stone-300">{meaning}</dd>
            </div>
          ))}
        </dl>
      </details>
    </Card>
  );
}
