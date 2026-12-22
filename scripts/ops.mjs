// The whole system with its monitoring, on this computer (Docker must run).
//   pnpm ops         build and start everything
//   pnpm ops stop    stop it, keeping its history
//   pnpm ops visit   twelve doctors use the app for some minutes (pnpm ops visit 5)
//   pnpm ops crash   stop one copy of the app for 30 seconds and count what visitors see
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { personOn } from "./person.mjs";

const SECRETS = "monitoring/.env"; // invented here the first time, never committed
if (!existsSync(SECRETS)) writeFileSync(SECRETS, ["OPS_DB_PASSWORD", "METRICS_TOKEN", "GRAFANA_PASSWORD"].map((name) => `${name}=${randomBytes(24).toString("hex")}\n`).join(""));

const files = [".env.local", SECRETS].filter((file) => existsSync(file)).flatMap((file) => ["--env-file", file]);
const compose = (...args) => {
  const { status } = spawnSync("docker", ["compose", ...files, "-f", "monitoring/compose.yaml", ...args], { stdio: "inherit" });
  if (status !== 0) process.exit(status ?? 1);
};
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Opens a page ten times a second while one copy is down, like visitors would. */
async function crash() {
  const seen = { good: 0, failed: 0, slowest: 0 };
  let watching = true;
  const visit = async () => {
    const from = performance.now();
    const ok = await fetch("http://127.0.0.1:8080/fr/login").then(async (r) => r.ok && (await r.text()).includes("MedTwin AI"), () => false);
    seen[ok ? "good" : "failed"]++;
    seen.slowest = Math.max(seen.slowest, performance.now() - from);
  };
  const visits = [];
  const visitors = (async () => {
    for (; watching; await pause(100)) visits.push(visit());
  })();
  await pause(3000);
  console.log("Copy 1 is killed.");
  compose("kill", "web-1");
  await pause(30000);
  console.log("Copy 1 comes back.");
  compose("up", "-d", "--no-build", "--no-deps", "--wait", "web-1");
  await pause(3000);
  watching = false;
  await visitors;
  await Promise.all(visits);
  console.log(`Pages opened: ${seen.good}. Failures: ${seen.failed}. Slowest: ${Math.round(seen.slowest)} ms.`);
  process.exitCode = seen.failed > 0 ? 1 : 0;
}

/** Doctors who look at their screens, open files, and sometimes ask the AI. */
async function visit(minutes) {
  const Person = personOn("http://localhost:8080");
  const until = Date.now() + minutes * 60_000;
  const failures = [];
  const doctor = async (n) => {
    const me = new Person();
    await me.submit(["/fr", "/en", "/ar"][n % 3], 'name="lang"');
    const { files } = await me.live();
    for (let turn = 0; Date.now() < until; turn++) {
      const { id } = files[(n + turn) % files.length];
      await me.live();
      if (turn % 4 === 0) await me.open(`/fr/doctor/patients/${id}/overview`).then((r) => r.text());
      if (turn % 4 === 2) await me.open(`/api/context?patient=${id}&lang=fr`);
      if (n === 0 && turn % 8 === 1) await me.ask({ patient: id, lang: "fr", messages: [{ role: "user", content: "Que montrent ses mesures ?" }] }).then((r) => r.text());
      await pause(1000 + Math.random() * 1500);
    }
  };
  await Promise.all(Array.from({ length: 12 }, (_, n) => pause(n * 400).then(() => doctor(n)).catch((error) => failures.push(error.message))));
  console.log(failures.length ? `Stopped early: ${failures.join("; ")}` : "The visitors left without a problem.");
}

const action = process.argv[2] ?? "start";
if (action === "start") {
  compose("up", "-d", "--build", "--wait");
  console.log("App: http://localhost:8080   Grafana: http://localhost:3300   Prometheus: http://localhost:9090");
} else if (action === "stop") compose("stop");
else if (action === "visit") await visit(Number(process.argv[3]) || 3);
else if (action === "crash") await crash();
else {
  console.error("Use: pnpm ops, pnpm ops stop, pnpm ops visit, or pnpm ops crash");
  process.exit(1);
}
