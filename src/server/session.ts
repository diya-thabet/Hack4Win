import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { closeSession, openSession, SESSION_DAYS, userOfSession, type Role, type User } from "./accounts";
import { getDb } from "./db";

const COOKIE = "epicurus";

/** Read once per request, never cached between requests. */
export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? userOfSession(await getDb(), token) : null;
});

export async function signIn(user: User) {
  await signOut(); // an old session on this device ends here
  const token = await openSession(await getDb(), user.id);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    // Plain http only happens on a laptop or a local network demo.
    secure: (await headers()).get("x-forwarded-proto") === "https",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 3600,
  });
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await closeSession(await getDb(), token);
  jar.delete(COOKIE);
}

export async function visitorAddress() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

/** For pages: sends visitors to the login page, and each role to its space. */
export async function requireRole(role: Role, lang: string) {
  const user = await currentUser();
  if (!user) redirect(`/${lang}/login`);
  if (user.role !== role) redirect(`/${lang}/${user.role}`);
  return user;
}
