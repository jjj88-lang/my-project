import "server-only";
import path from "node:path";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { env } from "@/server/env";
import * as schema from "./schema";

export type Db = NodePgDatabase<typeof schema>;
export { schema };

const MIGRATIONS = path.join(process.cwd(), "drizzle");

type Holder = { db?: Promise<Db> };
// Survive hot reloads in development: one connection per process.
const holder = globalThis as unknown as { __trailmarkDb?: Holder };
holder.__trailmarkDb ??= {};

async function connect(): Promise<Db> {
  if (env.databaseUrl) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const pool = new Pool({ connectionString: env.databaseUrl, max: 5 });
    return drizzle(pool, { schema });
  }
  // No DATABASE_URL: use the embedded Postgres (PGlite) so the app runs with zero setup.
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  let client;
  if (env.pgliteDir === "memory") {
    client = new PGlite();
  } else {
    const dir = path.resolve(/* turbopackIgnore: true */ process.cwd(), env.pgliteDir);
    const fs = await import("node:fs");
    fs.mkdirSync(dir, { recursive: true });
    client = new PGlite(dir);
  }
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  const typed = db as unknown as Db;
  if (env.seedDemo) {
    const { seedDemo } = await import("./seed");
    await seedDemo(typed);
  }
  return typed;
}

export function getDb(): Promise<Db> {
  const h = holder.__trailmarkDb as Holder;
  h.db ??= connect().catch((err) => {
    h.db = undefined;
    throw err;
  });
  return h.db;
}
