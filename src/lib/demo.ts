// Saved answers used when demo mode is on, there is no API key, or the API fails.
// On hackathon night: replace these with answers that match the demo script.

const DEMO_ANSWERS: { keyword: string; answer: string }[] = [
  {
    keyword: "university",
    answer:
      "Here are three ways to make a university smarter: a 24/7 assistant for students, automatic timetable planning, and early alerts for students who are falling behind.",
  },
];

const DEFAULT_ANSWER =
  "This is a saved demo answer. It shows how the assistant replies, even without an internet connection.";

export function demoAnswer(prompt: string): string {
  const match = DEMO_ANSWERS.find((d) =>
    prompt.toLowerCase().includes(d.keyword),
  );
  return match?.answer ?? DEFAULT_ANSWER;
}
