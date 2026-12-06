import "server-only";
import { getDb, schema } from "./db/client";

/** Record a security-relevant action. Never put secrets or essay text in `meta`. */
export async function audit(entry: { actorId?: string | null; action: string; entity?: string; entityId?: string; meta?: Record<string, unknown>; ipHash?: string }) {
  try {
    const db = await getDb();
    await db.insert(schema.auditLogs).values({
      actorId: entry.actorId ?? null,
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId,
      meta: entry.meta ?? {},
      ipHash: entry.ipHash,
    });
  } catch (err) {
    console.error("audit log failed", err);
  }
}
