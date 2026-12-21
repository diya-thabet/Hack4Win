import { KEYS, LABELS } from "@/lib/patient";

const TERMS = [
  ...KEYS.map((key) => [LABELS[key].name, LABELS[key].help]),
  ["Score de l'hôpital (NEWS2)", "Des points quand une mesure sort des limites prévues pour les adultes. Alerte urgente à partir de 5 points."],
  ["Jumeau numérique", "Copie informatique simplifiée du patient, qui connaît ses habitudes."],
  ["Isolation Forest", "Méthode d'apprentissage automatique qui repère des mesures inhabituelles pour ce patient."],
];

export function Glossary() {
  return (
    <details className="border-t border-line pt-5">
      <summary className="text-lg font-semibold">Comprendre les mots utilisés ici</summary>
      <dl className="mt-4 grid gap-x-10 gap-y-4 sm:grid-cols-2">
        {TERMS.map(([term, meaning]) => (
          <div key={term}>
            <dt className="font-semibold">{term}</dt>
            <dd className="text-ink-soft">{meaning}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
