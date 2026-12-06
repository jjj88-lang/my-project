import { and, eq } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import { newToken, sha256 } from "@/server/crypto";
import { getDb, schema } from "@/server/db/client";
import { idle } from "@/server/form";
import { createBooking, getOpenSlots } from "@/server/booking";
import { guest, makeMentorWithAvailability, makeUser } from "./helpers";

// The sign-up and sign-in actions read request headers and cookies and end in a redirect.
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.9" }),
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined }),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));

let n = 0;
const unique = (label: string) => `${label}-${Date.now()}-${++n}@example.test`;

async function invite(inviterId: string, email: string, inviteeRole: "parent" | "student", extra: Partial<typeof schema.authTokens.$inferInsert> = {}) {
  const db = await getDb();
  const token = newToken();
  await db.insert(schema.authTokens).values({ tokenHash: sha256(token), purpose: "family_invite", email, meta: { inviterId, inviteeRole }, expiresAt: new Date(Date.now() + 86400_000), ...extra });
  return token;
}

const form = (fields: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};

const birthDateForAge = (years: number) => {
  const d = new Date();
  d.setUTCFullYear(d.getUTCFullYear() - years);
  d.setUTCMonth(d.getUTCMonth() - 2);
  return d.toISOString().slice(0, 10);
};

const student = (email: string, extra: Record<string, string> = {}) =>
  form({ role: "student", name: "Sam Student", email, password: "a-long-password-1", birthDate: birthDateForAge(15), agree: "on", locale: "en", ...extra });

async function links(studentEmail: string) {
  const db = await getDb();
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, studentEmail));
  if (!u) return { user: undefined, parents: [] as string[] };
  const rows = await db.select().from(schema.familyLinks).where(eq(schema.familyLinks.studentId, u.id));
  return { user: u, parents: rows.map((r) => r.parentId) };
}

describe("family invitations", () => {
  it("looks up only real, unused, unexpired invitations from an active inviter", async () => {
    const { lookupInvite, inviteMatches } = await import("@/server/invites");
    const db = await getDb();
    const parent = await makeUser("parent");
    const email = unique("kid");
    const token = await invite(parent.id, email, "student");

    expect(await lookupInvite("x")).toBeNull();
    expect(await lookupInvite(undefined)).toBeNull();
    expect(await lookupInvite(newToken())).toBeNull();

    const found = await lookupInvite(token);
    expect(found).toMatchObject({ email, inviteeRole: "student", inviterId: parent.id });
    expect(inviteMatches(found, { email, role: "student" })).toBe(true);
    expect(inviteMatches(found, { email: unique("other"), role: "student" })).toBe(false);
    expect(inviteMatches(found, { email, role: "parent" })).toBe(false);
    expect(inviteMatches(null, { email, role: "student" })).toBe(false);

    // A password-reset token is not an invitation, even though it lives in the same table.
    const reset = newToken();
    await db.insert(schema.authTokens).values({ tokenHash: sha256(reset), purpose: "password_reset", email, userId: parent.id, expiresAt: new Date(Date.now() + 3600_000) });
    expect(await lookupInvite(reset)).toBeNull();

    expect(await lookupInvite(await invite(parent.id, email, "student", { expiresAt: new Date(Date.now() - 1000) }))).toBeNull();
    expect(await lookupInvite(await invite(parent.id, email, "student", { usedAt: new Date() }))).toBeNull();

    const disabled = await makeUser("parent", { status: "disabled" });
    expect(await lookupInvite(await invite(disabled.id, email, "student"))).toBeNull();
  });

  it("links a family exactly once and records the guardian's consent", async () => {
    const { lookupInvite, linkFamily } = await import("@/server/invites");
    const db = await getDb();
    const kid = await makeUser("student");
    const parent = await makeUser("parent");
    const token = await invite(kid.id, parent.email, "parent");
    const found = (await lookupInvite(token))!;

    await Promise.all([linkFamily(found, parent, "ip"), linkFamily(found, parent, "ip")]);
    expect(await db.select().from(schema.familyLinks).where(and(eq(schema.familyLinks.parentId, parent.id), eq(schema.familyLinks.studentId, kid.id)))).toHaveLength(1);
    expect(await db.select().from(schema.consents).where(and(eq(schema.consents.userId, parent.id), eq(schema.consents.kind, "guardian")))).toHaveLength(1);
    // The token is spent.
    expect(await lookupInvite(token)).toBeNull();
  });
});

describe("sign-up with an invitation", () => {
  it("a made-up invite value does not let a minor skip the parent email", async () => {
    const { signUp } = await import("@/server/actions/auth");
    const email = unique("minor");
    const res = await signUp(idle, student(email, { invite: "anything-at-all-that-is-not-a-real-token" }));
    expect(res.fields?.parentEmail).toBe("parent_email");
    expect((await links(email)).user).toBeUndefined();
  });

  it("an invitation sent to someone else cannot be used, and nothing is created", async () => {
    const { signUp } = await import("@/server/actions/auth");
    const parent = await makeUser("parent");
    const token = await invite(parent.id, unique("intended"), "student");
    const email = unique("stranger");
    const res = await signUp(idle, student(email, { invite: token, linkConsent: "on" }));
    expect(res.code).toBe("invite_mismatch");
    expect((await links(email)).user).toBeUndefined();
  });

  it("requires the invitee to agree to the link before an account is created", async () => {
    const { signUp } = await import("@/server/actions/auth");
    const parent = await makeUser("parent");
    const email = unique("invited");
    const token = await invite(parent.id, email, "student");
    const res = await signUp(idle, student(email, { invite: token }));
    expect(res.fields?.linkConsent).toBe("consent");
    expect((await links(email)).user).toBeUndefined();
  });

  it("links the student to the inviting parent when the address matches and they agree", async () => {
    const { signUp } = await import("@/server/actions/auth");
    const parent = await makeUser("parent");
    const email = unique("invited");
    const token = await invite(parent.id, email, "student");
    await expect(signUp(idle, student(email, { invite: token, linkConsent: "on" }))).rejects.toThrow("REDIRECT /en/dashboard");
    expect((await links(email)).parents).toEqual([parent.id]);
  });

  it("a parent cannot attach themselves to a student with an invitation meant for a student", async () => {
    const { signUp } = await import("@/server/actions/auth");
    const inviter = await makeUser("parent");
    const email = unique("role");
    const token = await invite(inviter.id, email, "student");
    const res = await signUp(idle, form({ role: "parent", name: "Pat Parent", email, password: "a-long-password-1", agree: "on", locale: "en", invite: token, linkConsent: "on" }));
    expect(res.code).toBe("invite_mismatch");
  });
});

describe("sign-in with an invitation", () => {
  it("links only the addressed account, and only with consent", async () => {
    const { signIn } = await import("@/server/actions/auth");
    const { hashPassword } = await import("@/server/crypto");
    const db = await getDb();
    const passwordHash = await hashPassword("a-long-password-1");
    const kid = await makeUser("student");
    const mum = await makeUser("parent", { passwordHash });
    const other = await makeUser("parent", { passwordHash });
    const token = await invite(kid.id, mum.email, "parent");
    const linked = async (parentId: string) => (await db.select().from(schema.familyLinks).where(and(eq(schema.familyLinks.parentId, parentId), eq(schema.familyLinks.studentId, kid.id)))).length;

    // Someone else signing in with the link in hand gains nothing.
    await expect(signIn(idle, form({ email: other.email, password: "a-long-password-1", locale: "en", invite: token, linkConsent: "on" }))).rejects.toThrow("REDIRECT");
    expect(await linked(other.id)).toBe(0);
    // The right person, without ticking the box: signed in, not linked, invitation still usable.
    await expect(signIn(idle, form({ email: mum.email, password: "a-long-password-1", locale: "en", invite: token }))).rejects.toThrow("REDIRECT");
    expect(await linked(mum.id)).toBe(0);
    // The right person, agreeing.
    await expect(signIn(idle, form({ email: mum.email, password: "a-long-password-1", locale: "en", invite: token, linkConsent: "on" }))).rejects.toThrow("REDIRECT");
    expect(await linked(mum.id)).toBe(1);
  });
});

describe("booking actions", () => {
  it("two simultaneous reschedules of one booking leave exactly one confirmed booking", async () => {
    const { rescheduleBooking } = await import("@/server/actions/booking");
    const db = await getDb();
    const mentor = await makeMentorWithAvailability();
    // Three days out, so the booking can still be changed (changes close 24 hours before).
    const open = (await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0].slots.filter((iso) => Date.parse(iso) > Date.now() + 3 * 86400_000);
    const email = unique("mover");
    const { manageToken } = await createBooking(guest(mentor.id, new Date(open[2]), email));
    const move = (slot: string) => rescheduleBooking(idle, form({ token: manageToken, slot, mentorId: mentor.id, timezone: "UTC", locale: "en" }));
    const results = await Promise.allSettled([move(open[6]), move(open[10])]);
    // The winner ends in a redirect to its new booking; the other is told the time is no longer available.
    expect(results.filter((r) => r.status === "rejected" && String(r.reason).includes("REDIRECT /en/book/manage/"))).toHaveLength(1);
    expect(results.filter((r) => r.status === "fulfilled" && r.value.code === "slot_taken")).toHaveLength(1);
    const confirmed = await db.select().from(schema.bookings).where(and(eq(schema.bookings.email, email), eq(schema.bookings.status, "confirmed")));
    expect(confirmed).toHaveLength(1);
  });

  it("asks a parent to book when a student says they are in grade 8 or below", async () => {
    const { bookConsultation } = await import("@/server/actions/booking");
    const db = await getDb();
    const mentor = await makeMentorWithAvailability();
    const open = (await getOpenSlots("intro", { mentorIds: [mentor.id] }))[0].slots;
    const email = unique("young");
    const res = await bookConsultation(idle, form({ kind: "intro", mentorId: mentor.id, slot: open[30], name: "Young Student", email, bookerRole: "student", studentGrade: "8", studentAge: "on", country: "United States", language: "en", timezone: "UTC", locale: "en", consent: "on" }));
    expect(res.code).toBe("parent_books");
    expect(await db.select().from(schema.bookings).where(eq(schema.bookings.email, email))).toHaveLength(0);
  });
});

