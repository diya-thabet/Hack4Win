// Saved answers used when demo mode is on, there is no key, or the AI fails.
const DEMO_ANSWERS: { keywords: string[]; answer: string }[] = [
  {
    keywords: ["tempér", "fièvre"],
    answer:
      "La température aide à repérer une fièvre. Après une opération, une température qui monte peut signaler un problème, par exemple une infection. Si elle augmente, contactez votre équipe soignante.",
  },
  {
    keywords: ["pouls", "cœur", "coeur"],
    answer:
      "Le pouls est le nombre de battements du cœur par minute. Il peut monter avec l'effort, le stress, la douleur ou la fièvre. Une hausse inhabituelle au repos mérite d'être signalée.",
  },
  {
    keywords: ["oxyg", "spo", "respir"],
    answer:
      "La SpO₂ indique la part d'oxygène transportée par le sang. Si vous avez du mal à respirer, n'attendez pas : appelez un médecin ou les urgences.",
  },
  {
    keywords: ["tension", "pression"],
    answer:
      "La tension est la pression du sang dans les artères. Une baisse par rapport à votre habitude, surtout avec des vertiges ou une grande fatigue, doit être signalée.",
  },
];

const DEFAULT_ANSWER =
  "Je peux vous expliquer les mesures suivies : température, pouls, respiration, oxygène et tension. Pour un symptôme qui vous inquiète, contactez votre médecin.";

export function demoAnswer(prompt: string): string {
  const text = prompt.toLowerCase();
  return DEMO_ANSWERS.find((d) => d.keywords.some((k) => text.includes(k)))?.answer ?? DEFAULT_ANSWER;
}
