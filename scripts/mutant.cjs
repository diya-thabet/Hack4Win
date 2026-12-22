// Runs test files with one small bug put in one file, without touching the disk.
/* eslint-disable @typescript-eslint/no-require-imports */
const { readFileSync } = require("node:fs");
const Module = require("node:module");
const { resolve } = require("node:path");

const { path, start, end, text } = JSON.parse(process.env.MUTANT);
const load = Module._extensions[".js"];
Module._extensions[".js"] = (module, file) => {
  if (resolve(file) !== path) return load(module, file);
  const code = readFileSync(file, "utf8");
  module._compile(code.slice(0, start) + text + code.slice(end), file);
};
for (const test of process.argv.slice(2)) require(resolve(test));
