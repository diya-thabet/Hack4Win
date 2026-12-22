// Mutation testing: "who tests the tests?". Puts one small bug at a time in the
// code that decides about patients (<= becomes <, && becomes ||, 3 becomes 4...)
// and runs its tests. A bug nobody notices shows a missing test.
// `pnpm mutate`, about a minute. `pnpm mutate clock` for one file.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { resolve } from "node:path";
import ts from "typescript";

const T = (...names) => names.map((name) => `.test-build/tests/${name}.test.js`);
const TARGETS = {
  "lib/news2": T("news2", "limits"),
  "lib/alarm": T("limits", "box"),
  "lib/clock": T("limits", "words"),
  "lib/profile": T("limits", "patients"),
  "lib/reading": T("limits"),
  "lib/twin": T("twin", "limits"),
  "lib/box": T("box", "limits"),
  "lib/empathy": T("empathy", "ai-writing"),
  "lib/guard": T("guardrails", "writing", "limits", "empathy"),
  "lib/writing": T("ai-writing", "writing", "empathy"),
};
const SWAP = {
  "<": "<=", "<=": "<", ">": ">=", ">=": ">", "===": "!==", "!==": "===", "&&": "||", "||": "&&", "??": "&&", "+": "-", "-": "+", "*": "/", "/": "*",
};

/** Every small bug that can be put in this file: [start, end, new text, line]. */
function bugsIn(code) {
  const file = ts.createSourceFile("x.js", code, ts.ScriptTarget.Latest, true);
  const bugs = [];
  const add = (node, text) => bugs.push({ start: node.getStart(), end: node.end, text, was: node.getText(), line: file.getLineAndCharacterOfPosition(node.getStart()).line + 1 });
  const visit = (node) => {
    if (ts.isParenthesizedExpression(node) && /^\(0, \w+\.\w+\)$/.test(node.getText())) return; // written by the compiler: a plain call
    if (ts.isVariableStatement(node) && /^var __/.test(node.getText())) return; // written by the compiler
    if (ts.isExpressionStatement(node) && /^(Object\.defineProperty\()?exports/.test(node.getText()) && !/=>|function/.test(node.getText())) return;
    if (ts.isBinaryExpression(node)) {
      const sign = node.operatorToken.getText();
      const words = sign === "+" && [node.left, node.right].some((side) => /["'`]/.test(side.getText())); // joins texts
      if (SWAP[sign] && !words) add(node.operatorToken, SWAP[sign]);
    } else if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.ExclamationToken) add(node, node.operand.getText());
    else if (ts.isNumericLiteral(node) && Number(node.text) < 5000) add(node, String(Number(node.text) + 1)); // not the waiting times
    else if (node.kind === ts.SyntaxKind.TrueKeyword) add(node, "false");
    else if (node.kind === ts.SyntaxKind.FalseKeyword) add(node, "true");
    else if (ts.isIfStatement(node)) add(node.expression, "false");
    ts.forEachChild(node, visit);
  };
  visit(file);
  return bugs;
}

/** True when a test fails, which is what we want. */
const noticed = (path, { start, end, text }, tests) =>
  new Promise((done) => {
    const env = { ...process.env, MUTANT: JSON.stringify({ path, start, end, text }) };
    const child = spawn(process.execPath, ["scripts/mutant.cjs", ...tests], { env, stdio: "ignore", timeout: 20000 });
    child.on("exit", (code) => done(code !== 0)); // too long (an endless loop) is noticed too
  });

const missed = process.argv.includes("missed"); // `pnpm mutate missed` lists what no test saw
const only = process.argv.slice(2).find((word) => word !== "missed");
const jobs = Object.entries(TARGETS).filter(([name]) => !only || name.endsWith(only)).flatMap(([name, tests]) => {
  const path = resolve(`.test-build/src/${name}.js`);
  return bugsIn(readFileSync(path, "utf8")).map((bug) => ({ name, path, bug, tests }));
});
for (const [name, tests] of Object.entries(TARGETS))
  if (await noticed(name, { start: 0, end: 0, text: "" }, tests)) throw new Error(`The tests of ${name} fail without any bug: fix them first.`);

const started = Date.now();
const queue = [...jobs];
await Promise.all(Array.from({ length: Math.max(2, availableParallelism() - 4) }, async () => {
  for (let job = queue.shift(); job; job = queue.shift()) job.noticed = await noticed(job.path, job.bug, job.tests);
}));

console.log("File          Bugs put in   Found by the tests");
for (const name of new Set(jobs.map((job) => job.name))) {
  const mine = jobs.filter((job) => job.name === name);
  const found = mine.filter((job) => job.noticed).length;
  console.log(`${name.slice(4).padEnd(14)}${String(mine.length).padStart(11)}${String(found).padStart(12)}  ${String(Math.round((100 * found) / mine.length)).padStart(3)} %`);
}
const found = jobs.filter((job) => job.noticed).length;
const percent = (100 * found) / jobs.length;
console.log(`${"Total".padEnd(14)}${String(jobs.length).padStart(11)}${String(found).padStart(12)}  ${percent.toFixed(1)} %   (${Math.round((Date.now() - started) / 1000)} s)`);
if (missed || only) for (const { name, bug } of jobs.filter((job) => !job.noticed)) console.log(`  not found: ${name}:${bug.line}  ${bug.was.slice(0, 60)}  ->  ${bug.text.slice(0, 60)}`);
if (!only && percent < 80) process.exitCode = 1;
