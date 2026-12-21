// Accounts and sessions. No framework code here, so it is easy to test.
import type { Db } from "./db";
import { checkPassword, hashPassword, hashToken, newToken } from "./secrets";

export type Role = "doctor" | "patient";
export type User = { id: string; name: string; email: string; role: Role; sandbox: boolean };

const USER = "users.id, users.name, users.email, users.role, users.sandbox";
export const SESSION_DAYS = 7;
const SANDBOX_HOURS = 24;

const cleanEmail = (email: string) => email.trim().toLowerCase();

/** Returns null when the email already has an account. */
export async function createUser(db: Db, input: { name: string; email: string; password: string; role: Role }) {
  const [user] = await db.query<User>(
    `insert into users (name, email, password_hash, role) values ($1, $2, $3, $4)
     on conflict (email) do nothing returning ${USER}`,
    [input.name.trim(), cleanEmail(input.email), await hashPassword(input.password), input.role],
  );
  return user ?? null;
}

/** A temporary account for "try the demo": no password, deleted after a day. */
export async function createSandboxUser(db: Db, name: string, role: Role) {
  await db.query(`delete from users where sandbox and created_at < now() - interval '${SANDBOX_HOURS} hours'`);
  const [user] = await db.query<User>(
    `insert into users (name, email, role, sandbox) values ($1, $2, $3, true) returning ${USER}`,
    [name, `${newToken().toLowerCase()}@demo.invalid`, role],
  );
  return user;
}

export async function checkLogin(db: Db, email: string, password: string): Promise<User | null> {
  const [found] = await db.query<User & { password_hash: string | null }>(
    `select ${USER}, users.password_hash from users where email = $1`,
    [cleanEmail(email)],
  );
  if (!(await checkPassword(password, found?.password_hash))) return null;
  const { id, name, role, sandbox } = found;
  return { id, name, email: found.email, role, sandbox };
}

export async function openSession(db: Db, userId: string) {
  const token = newToken();
  await db.query("delete from sessions where expires_at < now()");
  await db.query(`insert into sessions values ($1, $2, now() + interval '${SESSION_DAYS} days')`, [hashToken(token), userId]);
  return token;
}

export async function userOfSession(db: Db, token: string | undefined): Promise<User | null> {
  if (!token) return null;
  const [user] = await db.query<User>(
    `select ${USER} from sessions join users on users.id = sessions.user_id
     where token_hash = $1 and expires_at > now()`,
    [hashToken(token)],
  );
  return user ?? null;
}

export async function closeSession(db: Db, token: string) {
  await db.query("delete from sessions where token_hash = $1", [hashToken(token)]);
}

export async function deleteUser(db: Db, user: User) {
  await db.query("delete from users where id = $1", [user.id]);
}

/** Counts an attempt and says whether it is allowed. Shared by all servers. */
export async function allowAttempt(db: Db, key: string, max: number, minutes: number) {
  await db.query("delete from attempts where at < now() - interval '1 day'");
  const hashed = hashToken(key);
  const [{ count }] = await db.query<{ count: number }>(
    "select count(*)::int as count from attempts where key = $1 and at > now() - make_interval(mins => $2)",
    [hashed, minutes],
  );
  if (count >= max) return false;
  await db.query("insert into attempts (key) values ($1)", [hashed]);
  return true;
}
