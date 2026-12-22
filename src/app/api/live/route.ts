// Asked every two seconds by an open screen: state of the user's files, and
// the messages of one of them when a conversation is on screen.
import { connection } from "next/server";
import { getDb } from "@/server/db";
import { liveOf } from "@/server/live";
import { listMessages, markRead } from "@/server/patients";
import { currentUser } from "@/server/session";
import { timed } from "@/server/metrics";

export const GET = timed("live", async (request) => {
  await connection();
  try {
    const user = await currentUser();
    if (!user) return Response.json({ error: "login" }, { status: 401 });
    const db = await getDb();
    const id = new URL(request.url).searchParams.get("messages");
    let messages;
    if (id) {
      messages = await listMessages(db, user, id);
      if (!messages) return Response.json({ error: "not found" }, { status: 404 });
      await markRead(db, user, id);
    }
    return Response.json({ ...(await liveOf(db, user)), messages }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Live data failed:", error);
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
});
