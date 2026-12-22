// `pnpm evaluate`: the table of the "Comment on le sait ?" page, in the terminal.
import { CASES, evaluate, type Case } from "../src/lib/evaluate";

const PATIENTS = 200;
console.log(`${PATIENTS} virtual patients per line: % with an alert (hour by which half had it)`);
for (const name of Object.keys(CASES) as Case[]) {
  const cells = Object.entries(evaluate(name, PATIENTS, 5000)).map(([method, { percent, hour }]) => `${method} ${percent}%${hour === null ? "" : ` (h${hour})`}`);
  console.log(name.padEnd(12), cells.join("  "));
}
