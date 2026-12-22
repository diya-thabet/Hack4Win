// One small door to PostgreSQL. With DATABASE_URL it talks to a real server;
// otherwise it runs the same PostgreSQL inside the app (PGlite), for local
// work, tests and an offline demo.
import { SCHEMA } from "./schema";

export type Db = {
  query<T>(sql: string, params?: unknown[]): Promise<T[]>;
};

async function connect(url: string): Promise<Db> {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: url, max: 5, connectionTimeoutMillis: 8000 });
  // An idle connection can drop; the pool opens another one.
  pool.on("error", (error) => console.error("Database connection lost:", error.message));
  // Several copies of the app may start together: one at a time creates tables.
  const client = await pool.connect();
  try {
    await client.query("begin");
    await client.query("select pg_advisory_xact_lock(190)");
    await client.query(SCHEMA);
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
  return { query: async (sql, params) => (await pool.query(sql, params)).rows };
}

/** `folder` undefined keeps everything in memory. */
export async function openLocal(folder?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  if (folder) (await import("node:fs")).mkdirSync(folder, { recursive: true });
  const lite = new PGlite(folder);
  await lite.exec(SCHEMA);
  return { query: async <T,>(sql: string, params?: unknown[]) => (await lite.query<T>(sql, params)).rows };
}

const LAPTOP_FOLDER = ".data/pg";

async function open(): Promise<Db> {
  const local = process.env.LOCAL_DB; // "memory" or a folder: chosen on purpose, so it wins
  if (local) return openLocal(local === "memory" ? undefined : local);
  const url = process.env.DATABASE_URL;
  const production = process.env.NODE_ENV === "production";
  if (!url && production) throw new Error("No database: set DATABASE_URL (or LOCAL_DB for an offline demo).");
  if (!url) return openLocal(LAPTOP_FOLDER);
  try {
    return await connect(url);
  } catch (error) {
    if (production) throw error;
    console.warn("PostgreSQL does not answer (is Docker running?). Using the built-in database.");
    return openLocal(LAPTOP_FOLDER);
  }
}

// Kept on globalThis so a code reload in development reuses the connection.
const store = globalThis as { epicurusDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  store.epicurusDb ??= open().catch((error) => {
    store.epicurusDb = undefined; // try again at the next request
    throw error;
  });
  return store.epicurusDb;
}
