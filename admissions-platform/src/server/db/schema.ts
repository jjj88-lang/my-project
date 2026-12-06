import { sql } from "drizzle-orm";
import { boolean, date, index, integer, jsonb, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
const createdAt = () => ts("created_at").notNull().defaultNow();

export type Role = "student" | "parent" | "mentor";

export const users = pgTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  /** scrypt hash; null until an invited user sets a password. */
  passwordHash: text("password_hash"),
  role: text("role").$type<Role>().notNull(),
  isAdmin: boolean("is_admin").notNull().default(false),
  locale: text("locale").notNull().default("en"),
  timezone: text("timezone").notNull().default("America/New_York"),
  /** Students only: needed to decide whether a guardian must be involved. */
  birthDate: date("birth_date"),
  grade: text("grade"),
  country: text("country"),
  /** Mentors only: link to the public profile and their video room. */
  founderSlug: text("founder_slug"),
  meetingUrl: text("meeting_url"),
  status: text("status").$type<"active" | "disabled">().notNull().default("active"),
  createdAt: createdAt(),
  lastLoginAt: ts("last_login_at"),
});

export const sessions = pgTable(
  "sessions",
  {
    id: id(),
    /** SHA-256 of the cookie value; the raw token is never stored. */
    tokenHash: text("token_hash").notNull().unique(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
    expiresAt: ts("expires_at").notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/** Single-use, expiring tokens for password resets and family invitations. */
export const authTokens = pgTable("auth_tokens", {
  id: id(),
  tokenHash: text("token_hash").notNull().unique(),
  purpose: text("purpose").$type<"password_reset" | "family_invite">().notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  meta: jsonb("meta").$type<{ inviterId?: string; inviteeRole?: Role }>().notNull().default({}),
  createdAt: createdAt(),
  expiresAt: ts("expires_at").notNull(),
  usedAt: ts("used_at"),
});

export const familyLinks = pgTable(
  "family_links",
  {
    parentId: uuid("parent_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.parentId, t.studentId] })],
);

export const mentorAssignments = pgTable(
  "mentor_assignments",
  {
    mentorId: uuid("mentor_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.mentorId, t.studentId] })],
);

/** Weekly recurring availability, expressed in the mentor's own time zone. */
export const availabilityRules = pgTable(
  "availability_rules",
  {
    id: id(),
    mentorId: uuid("mentor_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    weekday: integer("weekday").notNull(), // 0 = Sunday
    startMinute: integer("start_minute").notNull(),
    endMinute: integer("end_minute").notNull(),
    timezone: text("timezone").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("availability_mentor_idx").on(t.mentorId)],
);

export const bookings = pgTable(
  "bookings",
  {
    id: id(),
    mentorId: uuid("mentor_id").notNull().references(() => users.id),
    startsAt: ts("starts_at").notNull(),
    endsAt: ts("ends_at").notNull(),
    status: text("status").$type<"confirmed" | "cancelled" | "completed" | "no_show">().notNull().default("confirmed"),
    kind: text("kind").$type<"intro" | "session">().notNull().default("intro"),
    name: text("name").notNull(),
    email: text("email").notNull(),
    bookerRole: text("booker_role").$type<"parent" | "student">().notNull(),
    studentGrade: text("student_grade"),
    country: text("country"),
    language: text("language").notNull().default("en"),
    topic: text("topic"),
    notes: text("notes"),
    locale: text("locale").notNull().default("en"),
    timezone: text("timezone").notNull(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    studentId: uuid("student_id").references(() => users.id, { onDelete: "set null" }),
    enrollmentId: uuid("enrollment_id"),
    manageTokenHash: text("manage_token_hash").notNull().unique(),
    createdAt: createdAt(),
    cancelledAt: ts("cancelled_at"),
    reminderSentAt: ts("reminder_sent_at"),
  },
  (t) => [
    // A mentor can never hold two confirmed bookings that start at the same instant.
    uniqueIndex("bookings_mentor_slot_uq").on(t.mentorId, t.startsAt).where(sql`${t.status} = 'confirmed'`),
    index("bookings_starts_idx").on(t.startsAt),
  ],
);

export const contactMessages = pgTable("contact_messages", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  topic: text("topic").notNull(),
  message: text("message").notNull(),
  locale: text("locale").notNull().default("en"),
  status: text("status").$type<"new" | "handled">().notNull().default("new"),
  createdAt: createdAt(),
});

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: id(),
  email: text("email").notNull().unique(),
  locale: text("locale").notNull().default("en"),
  status: text("status").$type<"pending" | "confirmed" | "unsubscribed">().notNull().default("pending"),
  tokenHash: text("token_hash").notNull(),
  createdAt: createdAt(),
  confirmedAt: ts("confirmed_at"),
  unsubscribedAt: ts("unsubscribed_at"),
});

export const privacyRequests = pgTable("privacy_requests", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  relationship: text("relationship").notNull(),
  kind: text("kind").$type<"access" | "correct" | "delete" | "other">().notNull(),
  details: text("details"),
  status: text("status").$type<"new" | "in_progress" | "done">().notNull().default("new"),
  createdAt: createdAt(),
});

export const orders = pgTable(
  "orders",
  {
    id: id(),
    userId: uuid("user_id").notNull().references(() => users.id),
    studentId: uuid("student_id").references(() => users.id, { onDelete: "set null" }),
    packageSlug: text("package_slug").notNull(),
    amountCents: integer("amount_cents").notNull(),
    currency: text("currency").notNull().default("USD"),
    status: text("status").$type<"pending" | "paid" | "cancelled" | "refunded">().notNull().default("pending"),
    provider: text("provider").$type<"stripe" | "demo">().notNull(),
    providerSessionId: text("provider_session_id").unique(),
    termsVersion: text("terms_version").notNull(),
    termsAcceptedAt: ts("terms_accepted_at").notNull(),
    createdAt: createdAt(),
    paidAt: ts("paid_at"),
  },
  (t) => [index("orders_user_idx").on(t.userId)],
);

export const enrollments = pgTable("enrollments", {
  id: id(),
  orderId: uuid("order_id").notNull().unique().references(() => orders.id),
  studentId: uuid("student_id").references(() => users.id, { onDelete: "set null" }),
  packageSlug: text("package_slug").notNull(),
  sessionsTotal: integer("sessions_total").notNull(),
  sessionsUsed: integer("sessions_used").notNull().default(0),
  status: text("status").$type<"active" | "completed" | "cancelled">().notNull().default("active"),
  createdAt: createdAt(),
});

/** Payment-provider event ids we have already processed (webhook idempotency). */
export const webhookEvents = pgTable("webhook_events", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  receivedAt: ts("received_at").notNull().defaultNow(),
});

export const tasks = pgTable(
  "tasks",
  {
    id: id(),
    studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    detail: text("detail"),
    dueDate: date("due_date"),
    status: text("status").$type<"open" | "done">().notNull().default("open"),
    createdById: uuid("created_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    completedAt: ts("completed_at"),
  },
  (t) => [index("tasks_student_idx").on(t.studentId)],
);

export const essays = pgTable(
  "essays",
  {
    id: id(),
    studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    prompt: text("prompt"),
    college: text("college"),
    status: text("status").$type<"draft" | "in_review" | "final">().notNull().default("draft"),
    /** Drafts are private to the student and mentors unless the student opts in. */
    sharedWithParents: boolean("shared_with_parents").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("essays_student_idx").on(t.studentId)],
);

export const essayVersions = pgTable(
  "essay_versions",
  {
    id: id(),
    essayId: uuid("essay_id").notNull().references(() => essays.id, { onDelete: "cascade" }),
    version: integer("version").notNull(),
    content: text("content").notNull(),
    wordCount: integer("word_count").notNull(),
    /** Only the student who owns the essay may author a version. */
    createdById: uuid("created_by_id").notNull().references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("essay_versions_uq").on(t.essayId, t.version)],
);

export const essayFeedback = pgTable("essay_feedback", {
  id: id(),
  versionId: uuid("version_id").notNull().references(() => essayVersions.id, { onDelete: "cascade" }),
  authorId: uuid("author_id").notNull().references(() => users.id),
  body: text("body").notNull(),
  createdAt: createdAt(),
});

export const testScores = pgTable(
  "test_scores",
  {
    id: id(),
    studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    test: text("test").notNull(),
    kind: text("kind").$type<"official" | "practice">().notNull(),
    takenOn: date("taken_on").notNull(),
    total: integer("total").notNull(),
    detail: text("detail"),
    createdAt: createdAt(),
  },
  (t) => [index("scores_student_idx").on(t.studentId)],
);

export const activities = pgTable(
  "activities",
  {
    id: id(),
    studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    role: text("role"),
    description: text("description"),
    hoursPerWeek: integer("hours_per_week"),
    weeksPerYear: integer("weeks_per_year"),
    grades: text("grades"),
    createdAt: createdAt(),
  },
  (t) => [index("activities_student_idx").on(t.studentId)],
);

export const sessionNotes = pgTable(
  "session_notes",
  {
    id: id(),
    studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    mentorId: uuid("mentor_id").notNull().references(() => users.id),
    heldOn: date("held_on").notNull(),
    summary: text("summary").notNull(),
    nextSteps: text("next_steps"),
    createdAt: createdAt(),
  },
  (t) => [index("notes_student_idx").on(t.studentId)],
);

export const progressReports = pgTable(
  "progress_reports",
  {
    id: id(),
    studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    mentorId: uuid("mentor_id").notNull().references(() => users.id),
    period: text("period").notNull(),
    body: text("body").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("reports_student_idx").on(t.studentId)],
);

/** One thread per student, visible to the student, linked parents, assigned mentors and admins. */
export const messages = pgTable(
  "messages",
  {
    id: id(),
    studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    authorId: uuid("author_id").notNull().references(() => users.id),
    body: text("body").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("messages_student_idx").on(t.studentId)],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: id(),
    actorId: uuid("actor_id"),
    action: text("action").notNull(),
    entity: text("entity"),
    entityId: text("entity_id"),
    meta: jsonb("meta").$type<Record<string, unknown>>().notNull().default({}),
    ipHash: text("ip_hash"),
    createdAt: createdAt(),
  },
  (t) => [index("audit_created_idx").on(t.createdAt)],
);

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  windowStart: ts("window_start").notNull(),
  count: integer("count").notNull(),
});

export const emailOutbox = pgTable("email_outbox", {
  id: id(),
  toEmail: text("to_email").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  kind: text("kind").notNull(),
  /** "logged" = no email provider configured, so the message was recorded but not sent. */
  status: text("status").$type<"sent" | "failed" | "logged">().notNull(),
  error: text("error"),
  createdAt: createdAt(),
});

export const consents = pgTable("consents", {
  id: id(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  kind: text("kind").$type<"terms" | "privacy" | "guardian">().notNull(),
  version: text("version").notNull(),
  ipHash: text("ip_hash"),
  grantedAt: ts("granted_at").notNull().defaultNow(),
});
