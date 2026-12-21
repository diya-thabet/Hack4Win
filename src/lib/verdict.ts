// How the student did in the training case.
export function verdict(answer: number | null, twinHour: number, newsHour: number) {
  if (answer === null) return "none";
  if (answer < twinHour) return "before";
  if (answer === twinHour) return "same";
  return answer < newsHour ? "after" : "late";
}
