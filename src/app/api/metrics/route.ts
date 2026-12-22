// Read by Prometheus every few seconds. Without METRICS_TOKEN, as on the public
// site, this address does not exist.
import { createHash, timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { getDb } from "@/server/db";
import { readMetrics } from "@/server/metrics";

const digest = (text: string) => createHash("sha256").update(text).digest();

export async function GET(request: Request) {
  await connection();
  const token = process.env.METRICS_TOKEN;
  if (!token || !timingSafeEqual(digest(request.headers.get("authorization") ?? ""), digest(`Bearer ${token}`))) return new Response("Not found.", { status: 404 });
  return new Response(await readMetrics(getDb), { headers: { "Content-Type": "text/plain; version=0.0.4; charset=utf-8", "Cache-Control": "no-store" } });
}
