// Fails if a key is written in any file Git tracks.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const PATTERNS = [
  /FANAR_API_KEY[ \t]*=[ \t]*["']?[A-Za-z0-9_-]{8,}/,
  /vcp_[A-Za-z0-9]{20,}/,
  /sk-ant-[A-Za-z0-9_-]{10,}/,
  /gh[pousr]_[A-Za-z0-9]{30,}/,
  /AKIA[0-9A-Z]{16}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
];

const found = execSync("git ls-files", { encoding: "utf8" })
  .split("\n")
  .filter(Boolean)
  .filter((file) => {
    try {
      const text = readFileSync(file, "utf8");
      return PATTERNS.some((pattern) => pattern.test(text));
    } catch {
      return false; // deleted but not yet committed
    }
  });

if (found.length) {
  console.error("Possible secret in:", found.join(", "));
  process.exit(1);
}
console.log("No secrets found.");
