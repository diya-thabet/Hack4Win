import { Evaluation } from "@/components/public/Evaluation";
import { CASES, evaluate, type Case, type Result } from "@/lib/evaluate";

const PATIENTS = 200;

// Same patients every time, so the first table never changes by itself.
async function firstResults() {
  "use cache";
  return Object.fromEntries((Object.keys(CASES) as Case[]).map((name) => [name, evaluate(name, PATIENTS, 5000)])) as Record<Case, Result>;
}

export default async function EvaluationPage() {
  const first = await firstResults();
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8">
      <Evaluation first={first} patients={PATIENTS} />
    </main>
  );
}
