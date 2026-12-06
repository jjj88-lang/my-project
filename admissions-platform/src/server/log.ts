import "server-only";

type Loose = { name?: unknown; code?: unknown; message?: unknown; constraint?: unknown; cause?: Loose };

/**
 * Logs an error without the personal data that database drivers put into error
 * messages. A failed query's message includes the SQL and every parameter
 * (emails, birth dates, essay text), so for those only the underlying
 * database message and constraint name are kept. The driver's "detail" field,
 * which quotes the offending value, is never logged.
 */
export function logError(where: string, err: unknown): void {
  const e = (err ?? {}) as Loose;
  const cause = e.cause;
  const message = typeof e.message === "string" ? e.message : String(err);
  const carriesQuery = /failed query|params:/i.test(message);
  console.error(`[${where}]`, {
    name: typeof e.name === "string" ? e.name : "Error",
    code: e.code ?? cause?.code,
    constraint: e.constraint ?? cause?.constraint,
    message: carriesQuery ? (typeof cause?.message === "string" ? cause.message.slice(0, 200) : "database error") : message.slice(0, 300),
  });
}
