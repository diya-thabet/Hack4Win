// Load test: many people at once on the built app, for 20 seconds.
// `pnpm build && pnpm load` (or `pnpm load 100`). Each person asks for something
// every second: more than in real life, where a screen asks every 2 seconds.
import { startApp, BASE } from "./chrome.mjs";
import { personOn } from "./person.mjs";

const PEOPLE = Number(process.argv[2]) || 50;
const SECONDS = 20;
const LIMIT_MS = 500; // 95 requests out of 100 must be faster

const server = await startApp();
try {
  const Person = personOn(BASE);
  const doctor = new Person();
  await doctor.submit("/fr", 'name="lang"');
  const { files } = await doctor.live();
  const asks = [
    ["The doctor's list", "/api/live"], ["A conversation", `/api/live?messages=${files[0].id}`], ["What the AI may know", `/api/context?patient=${files[0].id}&lang=fr`],
    ["Home page", "/fr"], ["Medical words", "/ar/glossary"], ["Patient's file", `/fr/doctor/patients/${files[0].id}`],
  ];
  const times = asks.map(() => []);
  let failures = 0;
  const end = Date.now() + SECONDS * 1000;
  await Promise.all(Array.from({ length: PEOPLE }, async (_, person) => {
    await new Promise((resolve) => setTimeout(resolve, (person / PEOPLE) * 1000));
    for (let turn = person; Date.now() < end; turn++) {
      const start = performance.now();
      const ok = await fetch(BASE + asks[turn % asks.length][1], { headers: { cookie: doctor.cookie } }).then(async (r) => r.status === 200 && (await r.text()).length > 0, () => false);
      const ms = performance.now() - start;
      times[turn % asks.length].push(ms);
      if (!ok) failures++;
      await new Promise((resolve) => setTimeout(resolve, Math.max(0, 1000 - ms)));
    }
  }));
  const at = (list, part) => Math.round([...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * part))]);
  const line = (name, list) => console.log(`${name.padEnd(24)}${String(list.length).padStart(9)}${String(at(list, 0.5)).padStart(10)} ms${String(at(list, 0.95)).padStart(8)} ms${String(at(list, 1)).padStart(8)} ms`);
  const all = times.flat();
  console.log(`${PEOPLE} people at once, ${SECONDS} seconds, on this computer\n`);
  console.log("                         Requests     Median   95 of 100    Slowest");
  asks.forEach(([name], i) => line(name, times[i]));
  line("All", all);
  console.log(`\nFailures: ${failures} of ${all.length}`);
  if (failures > 0 || at(all, 0.95) > LIMIT_MS) process.exitCode = 1;
} finally {
  server.kill();
}
