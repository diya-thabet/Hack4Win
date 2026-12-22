// The page Prometheus reads, and the clock around each API route.
import { Gauge, Registry } from "prom-client";
import { severity } from "../lib/alarm";
import { readClock } from "../lib/clock";
import { metrics } from "../lib/metrics";
import type { Scenario } from "../lib/patient";
import type { Db } from "./db";
import { twinOf } from "./patients";

type Handler = (request: Request) => Promise<Response>;

/** Times an API route. An unexpected failure is counted, then passed on. */
export function timed(route: string, handler: Handler): Handler {
  return async (request) => {
    const from = process.hrtime.bigint();
    let status = 500;
    try {
      const response = await handler(request);
      status = response.status;
      return response;
    } finally {
      metrics().requests.observe({ route, method: request.method, status }, Number(process.hrtime.bigint() - from) / 1e9);
    }
  };
}

const LEVELS = ["normal", "check", "urgent", "critical"];

type Followed = { scenario: Scenario; base: number; started: string | number | null; danger: boolean };
type Totals = { danger: number; boxes: number; live: number; saved: number; removed: number };

/** Totals over the whole app. No name, text or identifier is even read. */
async function careGauges(db: Db): Promise<Registry> {
  const registry = new Registry();
  const gauge = (name: string, help: string, labelNames: string[] = []) => new Gauge({ name, help, labelNames, registers: [registry] });

  const followed = await db.query<Followed>(
    `select scenario, clock_base as base, clock_started as started,
       exists (select 1 from messages m where m.patient_id = patients.id and m.danger and m.handled_at is null) as danger
     from patients order by created_at desc limit 2000`,
  );
  const counts = [0, 0, 0, 0];
  for (const { scenario, base, started, danger } of followed) {
    const twin = twinOf(scenario);
    const { hour } = readClock({ base, startedAt: started === null ? null : Number(started) }, Date.now(), twin.firstAlert);
    counts[severity(twin, hour, danger).level]++;
  }
  const patients = gauge("medtwin_patients", "Patients followed, by degree of alert", ["level"]);
  LEVELS.forEach((level, i) => patients.set({ level }, counts[i]));

  const [totals] = await db.query<Totals>(
    `select (select count(*)::int from messages where danger and handled_at is null) as danger,
       (select count(*)::int from boxes where seen_at > now() - interval '15 seconds') as boxes,
       (select count(*)::int from reports where source = 'live') as live,
       (select count(*)::int from reports where source = 'saved') as saved,
       (select coalesce(sum(removed), 0)::int from reports) as removed`,
  );
  gauge("medtwin_danger_messages_waiting", "Messages of danger that no doctor has taken care of").set(totals.danger);
  gauge("medtwin_alarm_boxes_online", "Alarm boxes that asked for news in the last 15 seconds").set(totals.boxes);
  const reports = gauge("medtwin_reports", "Reports kept, by origin of the text", ["source"]);
  reports.set({ source: "ai" }, totals.live);
  reports.set({ source: "prepared" }, totals.saved);
  gauge("medtwin_ai_sentences_removed", "Sentences of the AI removed by the safety check, in the reports kept").set(totals.removed);
  return registry;
}

/** Everything, in the text format of Prometheus. Without a database, the app still describes itself. */
export async function readMetrics(db: () => Promise<Db>): Promise<string> {
  const own = await metrics().registry.metrics();
  try {
    return own + (await (await careGauges(await db())).metrics());
  } catch (error) {
    console.error("Metrics without the database:", error);
    return own;
  }
}
