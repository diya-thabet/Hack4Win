// Kubernetes sends visitors here only while the database answers.
import { connection } from "next/server";
import { getDb } from "@/server/db";

export async function GET() {
  await connection();
  try {
    await (await getDb()).query("select 1");
    return Response.json({ status: "ready" });
  } catch (error) {
    console.error("Not ready:", error);
    return Response.json({ status: "no database" }, { status: 503 });
  }
}
