// Starts PostgreSQL in Docker. The first time, invents a password and writes
// the address in .env.local, which is never committed.
import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const FILE = ".env.local";
const current = existsSync(FILE) ? readFileSync(FILE, "utf8") : "";
if (!/^POSTGRES_PASSWORD=./m.test(current)) {
  const password = randomBytes(24).toString("hex");
  const address = /^DATABASE_URL=./m.test(current) ? "" : `DATABASE_URL=postgres://epicurus:${password}@127.0.0.1:5439/epicurus\n`;
  appendFileSync(FILE, `\nPOSTGRES_PASSWORD=${password}\n${address}`);
}
const { status } = spawnSync("docker", ["compose", "--env-file", FILE, "up", "-d", "--wait"], { stdio: "inherit" });
if (status === 0) console.log("PostgreSQL is ready. Restart `pnpm dev` if it was running.");
process.exit(status ?? 1);
