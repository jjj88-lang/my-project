/**
 * Applies database migrations to the Postgres database in DATABASE_URL.
 * (The embedded development database migrates itself on start.)
 * Usage: DATABASE_URL=postgres://… npm run db:migrate
 */
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("Set DATABASE_URL to the Postgres connection string first.");
    process.exit(1);
  }
  const pool = new pg.Pool({ connectionString: url, max: 1 });
  await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
  await pool.end();
  console.log("Migrations applied.");
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
