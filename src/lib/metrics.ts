// What the app counts about itself, read by Prometheus. Numbers only: never a
// name, a message or an identifier of a patient.
import { collectDefaultMetrics, Counter, Histogram, Registry } from "prom-client";

function create() {
  const registry = new Registry();
  collectDefaultMetrics({ register: registry, prefix: "medtwin_" });
  return {
    registry,
    requests: new Histogram({
      name: "medtwin_api_request_seconds",
      help: "Time the app takes to answer, for each API route",
      labelNames: ["route", "method", "status"],
      buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 30],
      registers: [registry],
    }),
    ai: new Histogram({
      name: "medtwin_ai_call_seconds",
      help: "Time of each call to the AI, and whether it answered",
      labelNames: ["result"],
      buckets: [0.5, 1, 2, 3, 5, 8, 12, 20, 30],
      registers: [registry],
    }),
    aiSkipped: new Counter({
      name: "medtwin_ai_skipped_total",
      help: "Answers prepared in advance because the AI is off or has no key",
      registers: [registry],
    }),
  };
}

// Kept on globalThis: every route must write in the same register.
const store = globalThis as { medtwinMetrics?: ReturnType<typeof create> };
export const metrics = () => (store.medtwinMetrics ??= create());
