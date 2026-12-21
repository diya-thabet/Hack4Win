// Checks who is logged in, then loads their files. Never cached: health data.
import { connection } from "next/server";
import type { Role } from "@/server/accounts";
import { getDb } from "@/server/db";
import { liveOf } from "@/server/live";
import { requireRole } from "@/server/session";
import { LiveProvider } from "./Live";
import { Shell } from "./Shell";

export async function SpaceLayout({ role, lang, children }: { role: Role; lang: string; children: React.ReactNode }) {
  await connection();
  const user = await requireRole(role, lang);
  const initial = await liveOf(await getDb(), user);
  return (
    <LiveProvider key={user.id} user={user} initial={initial}>
      <Shell>{children}</Shell>
    </LiveProvider>
  );
}
