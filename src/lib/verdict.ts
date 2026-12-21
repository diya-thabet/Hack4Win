// The sentence given to the student after the training case.
export function verdict(answer: number | null, twinHour: number, newsHour: number) {
  if (answer === null) return "Vous n'avez pas donné l'alerte.";
  if (answer < twinHour) return "Vous avez alerté avant le jumeau. Était-ce un signe clair, ou une intuition ?";
  if (answer === twinHour) return "Vous avez alerté à la même heure que le jumeau.";
  if (answer < newsHour) return "Vous avez alerté après le jumeau, mais avant le score de l'hôpital.";
  return "Vous avez alerté au moment du score de l'hôpital, ou après.";
}
