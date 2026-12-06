/**
 * Creates a mentor account with admin rights (the founders' accounts).
 * Usage:
 *   ADMIN_EMAIL=you@example.com ADMIN_NAME="Your Name" ADMIN_PASSWORD='a long passphrase' \
 *   [FOUNDER_SLUG=justin-jeon] [ADMIN_TIMEZONE=America/New_York] npm run create-admin
 * The password is read from the environment so it never lands in shell history files
 * when set through a secrets manager. It is stored only as a scrypt hash.
 */
import { eq } from "drizzle-orm";
import { hashPassword } from "@/server/crypto";
import { getDb, schema } from "@/server/db/client";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const name = process.env.ADMIN_NAME?.trim();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !name) throw new Error("Set ADMIN_EMAIL and ADMIN_NAME.");
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters.");
  const db = await getDb();
  const existing = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, email)).limit(1);
  if (existing.length) throw new Error(`An account for ${email} already exists. Nothing was changed.`);
  await db.insert(schema.users).values({
    email,
    name,
    passwordHash: await hashPassword(password),
    role: "mentor",
    isAdmin: true,
    founderSlug: process.env.FOUNDER_SLUG || null,
    timezone: process.env.ADMIN_TIMEZONE || "America/New_York",
  });
  console.log(`Created admin mentor account for ${email}. Sign in, then set your availability.`);
}
main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
