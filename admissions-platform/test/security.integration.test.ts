import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { relationTo, visibleStudentIds } from "@/server/authz";
import { hashPassword, keyedHash, newToken, sha256, verifyPassword } from "@/server/crypto";
import { getDb, schema } from "@/server/db/client";
import { fail, isBot, parseForm, zChecked, zEmail, zText } from "@/server/form";
import { rateLimit } from "@/server/rate-limit";
import { loadStudentWorkspace } from "@/server/student-data";
import { makeUser } from "./helpers";

describe("passwords and tokens", () => {
  it("hashes with a per-password salt and verifies only the right password", async () => {
    const a = await hashPassword("correct horse battery staple");
    const b = await hashPassword("correct horse battery staple");
    expect(a).toMatch(/^scrypt\$32768\$8\$1\$/);
    expect(a).not.toBe(b);
    expect(a).not.toContain("correct horse");
    expect(await verifyPassword("correct horse battery staple", a)).toBe(true);
    expect(await verifyPassword("correct horse battery stapl", a)).toBe(false);
    expect(await verifyPassword("anything", null)).toBe(false);
    expect(await verifyPassword("anything", "plaintext")).toBe(false);
  });

  it("makes unguessable tokens and stable one-way hashes", () => {
    const t = newToken();
    expect(t.length).toBeGreaterThanOrEqual(43);
    expect(newToken()).not.toBe(t);
    expect(sha256(t)).toMatch(/^[0-9a-f]{64}$/);
    expect(keyedHash("203.0.113.9")).not.toContain("203.0.113.9");
    expect(keyedHash("203.0.113.9")).toBe(keyedHash("203.0.113.9"));
  });
});

describe("form validation", () => {
  const schemaDef = z.object({ name: zText(10), email: zEmail, agree: zChecked });
  const form = (o: Record<string, string>) => {
    const f = new FormData();
    for (const [k, v] of Object.entries(o)) f.set(k, v);
    return f;
  };

  it("returns field-level error codes that the page can translate", () => {
    const res = parseForm(schemaDef, form({ name: "", email: "nope" }));
    expect(res).toEqual({ error: fail("validation", { name: "required", email: "email", agree: "consent" }) });
    const long = parseForm(schemaDef, form({ name: "x".repeat(11), email: "a@b.co", agree: "on" }));
    expect("error" in long && long.error.fields).toEqual({ name: "too_long" });
  });

  it("normalises email and ignores framework-internal fields", () => {
    const res = parseForm(schemaDef, form({ name: " Ada ", email: "  ADA@Example.COM ", agree: "on", $ACTION_ID: "x" }));
    expect(res).toEqual({ data: { name: "Ada", email: "ada@example.com", agree: "on" } });
  });

  it("spots the honeypot", () => {
    expect(isBot(form({ company: "ACME" }))).toBe(true);
    expect(isBot(form({ company: "" }))).toBe(false);
  });
});

describe("rate limiting (embedded Postgres)", () => {
  it("allows up to the limit, then refuses", async () => {
    const key = `test:${newToken(6)}`;
    const results = [];
    for (let i = 0; i < 5; i++) results.push(await rateLimit(key, 3, 60));
    expect(results).toEqual([true, true, true, false, false]);
  });

  it("starts a fresh window once the old one has passed", async () => {
    const key = `test:${newToken(6)}`;
    expect(await rateLimit(key, 1, 60)).toBe(true);
    expect(await rateLimit(key, 1, 60)).toBe(false);
    const db = await getDb();
    const { eq } = await import("drizzle-orm");
    await db.update(schema.rateLimits).set({ windowStart: new Date(Date.now() - 120_000) }).where(eq(schema.rateLimits.key, key));
    expect(await rateLimit(key, 1, 60)).toBe(true);
  });
});

describe("who can see which student (embedded Postgres)", () => {
  it("derives relationships from the database, never from what the viewer claims", async () => {
    const db = await getDb();
    const [student, other, parent, stranger, mentor, otherMentor, admin] = await Promise.all([makeUser("student"), makeUser("student"), makeUser("parent"), makeUser("parent"), makeUser("mentor"), makeUser("mentor"), makeUser("mentor", { isAdmin: true })]);
    await db.insert(schema.familyLinks).values({ parentId: parent.id, studentId: student.id });
    await db.insert(schema.mentorAssignments).values({ mentorId: mentor.id, studentId: student.id });

    expect(await relationTo(db, parent, student.id)).toEqual({ self: false, parent: true, mentor: false });
    expect(await relationTo(db, stranger, student.id)).toEqual({ self: false, parent: false, mentor: false });
    expect(await relationTo(db, mentor, student.id)).toEqual({ self: false, parent: false, mentor: true });
    expect(await relationTo(db, otherMentor, student.id)).toEqual({ self: false, parent: false, mentor: false });
    expect(await relationTo(db, other, student.id)).toEqual({ self: false, parent: false, mentor: false });

    expect(await visibleStudentIds(db, parent)).toEqual([student.id]);
    expect(await visibleStudentIds(db, stranger)).toEqual([]);
    expect(await visibleStudentIds(db, otherMentor)).toEqual([]);
    expect(await visibleStudentIds(db, admin)).toEqual(expect.arrayContaining([student.id, other.id]));

    // The workspace loader returns nothing at all to an unrelated account.
    expect(await loadStudentWorkspace(stranger, student.id)).toBeNull();
    expect(await loadStudentWorkspace(other, student.id)).toBeNull();
    expect(await loadStudentWorkspace(otherMentor, student.id)).toBeNull();
    // Asking for a non-student id also returns nothing.
    expect(await loadStudentWorkspace(admin, parent.id)).toBeNull();

    const forParent = await loadStudentWorkspace(parent, student.id);
    expect(forParent?.student.id).toBe(student.id);
    expect(forParent?.allow("essay:read")).toBe(false);
    expect(forParent?.allow("notes:write")).toBe(false);
    const forMentor = await loadStudentWorkspace(mentor, student.id);
    expect(forMentor?.allow("notes:write")).toBe(true);
    expect(forMentor?.allow("essay:write")).toBe(false);
  });
});

describe("essay drafts (embedded Postgres)", () => {
  it("counts each essay's own versions and lists open tasks before finished ones", async () => {
    const db = await getDb();
    const student = await makeUser("student");
    const [a] = await db.insert(schema.essays).values({ studentId: student.id, title: "Essay A" }).returning();
    const [b] = await db.insert(schema.essays).values({ studentId: student.id, title: "Essay B" }).returning();
    await db.insert(schema.essayVersions).values([
      { essayId: a.id, version: 1, content: "one", wordCount: 1, createdById: student.id },
      { essayId: a.id, version: 2, content: "one two", wordCount: 2, createdById: student.id },
      { essayId: b.id, version: 1, content: "x", wordCount: 1, createdById: student.id },
    ]);
    await db.insert(schema.tasks).values([
      { studentId: student.id, title: "finished", status: "done" },
      { studentId: student.id, title: "still to do", status: "open" },
    ]);
    const data = await loadStudentWorkspace(student, student.id);
    const counts = Object.fromEntries((data?.essays ?? []).map((e) => [e.title, e.versions]));
    expect(counts).toEqual({ "Essay A": 2, "Essay B": 1 });
    expect(data?.tasks?.map((t) => t.title)).toEqual(["still to do", "finished"]);
  });
});

describe("client address, stored email copies and error logs", () => {
  it("takes the address our own proxy saw, not one the caller typed", async () => {
    const { clientIp } = await import("@/server/request");
    expect(clientIp("198.51.100.7", null)).toBe("198.51.100.7");
    // The caller sends a forged first entry; the proxy appends the real one.
    expect(clientIp("1.1.1.1, 198.51.100.7", null)).toBe("198.51.100.7");
    expect(clientIp("1.1.1.1, 2.2.2.2, 198.51.100.7", null)).toBe("198.51.100.7");
    // Two proxies in front (TRUSTED_PROXY_HOPS=2): the second from the right.
    expect(clientIp("1.1.1.1, 198.51.100.7, 10.0.0.1", null, 2)).toBe("198.51.100.7");
    expect(clientIp("198.51.100.7", null, 3)).toBe("198.51.100.7");
    expect(clientIp(null, " 198.51.100.8 ")).toBe("198.51.100.8");
    expect(clientIp(null, null)).toBe("unknown");
    expect(clientIp(" , ", null)).toBe("unknown");
  });

  it("removes sign-in and reset links from the stored copy of an email", async () => {
    const { redactTokens } = await import("@/server/email");
    const token = newToken();
    const text = `Hi Sam,\nReset your password: https://example.test/en/reset-password?token=${token}\nThanks`;
    const stored = redactTokens(text);
    expect(stored).not.toContain(token);
    expect(stored).toContain("Hi Sam,");
    expect(stored).toContain("https://example.test/en/reset-password?token=");
  });

  it("does not print query parameters when a database error is logged", async () => {
    const { logError } = await import("@/server/log");
    const seen: unknown[][] = [];
    const spy = vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => void seen.push(args));
    const cause = Object.assign(new Error('duplicate key value violates unique constraint "users_email_uq"'), { code: "23505", constraint: "users_email_uq", detail: "Key (email)=(private@example.test) already exists." });
    const err = Object.assign(new Error('Failed query: insert into "users" ("email","birth_date") values ($1,$2)\nparams: private@example.test,2010-04-02'), { cause });
    logError("signup", err);
    logError("other", new Error("plain failure"));
    spy.mockRestore();
    const printed = JSON.stringify(seen);
    expect(printed).not.toContain("private@example.test");
    expect(printed).not.toContain("2010-04-02");
    expect(printed).toContain("users_email_uq");
    expect(printed).toContain("23505");
    expect(printed).toContain("plain failure");
  });
});

