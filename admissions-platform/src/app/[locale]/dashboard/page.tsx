import Link from "next/link";
import { and, asc, desc, eq, gte, inArray, isNull, sql } from "drizzle-orm";
import { ActionForm, Field, Submit } from "@/components/forms/ActionForm";
import { StudentWorkspace } from "@/components/dash/StudentWorkspace";
import { Empty, Panel, Pill, moment, quietButton } from "@/components/dash/ui";
import { fmt } from "@/components/ui/primitives";
import { formatPrice } from "@/data/pricing";
import { href, localeMeta, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/content/en";
import { loadLocale } from "@/lib/page";
import { inviteStudent, markBooking } from "@/server/actions/dashboard";
import { requireUser, type User } from "@/server/auth";
import { visibleStudentIds } from "@/server/authz";
import { getDb, schema } from "@/server/db/client";
import { loadStudentWorkspace } from "@/server/student-data";

export const dynamic = "force-dynamic";

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, dict } = await loadLocale(params);
  const user = await requireUser(locale);
  const Home = user.role === "student" ? StudentHome : user.role === "parent" ? ParentHome : MentorHome;
  return (
    <>
      {/* The greeting in the layout is decoration; this is the page's heading for screen readers. */}
      <h1 className="sr-only">{dict.app.dash.nav.home}</h1>
      <Home user={user} locale={locale} dict={dict} />
    </>
  );
}

type HomeProps = { user: User; locale: Locale; dict: Dictionary };

/** The current moment, and how far back unmarked past bookings stay on a mentor's list. */
function bookingWindow() {
  const now = Date.now();
  return { now, since: new Date(now - 14 * 86400_000) };
}

async function StudentHome({ user, locale, dict }: HomeProps) {
  const data = await loadStudentWorkspace(user, user.id);
  if (!data) return null;
  const db = await getDb();
  const pending = data.hasParent ? [] : await db.select({ id: schema.authTokens.id }).from(schema.authTokens).where(and(eq(schema.authTokens.purpose, "family_invite"), sql`${schema.authTokens.meta}->>'inviterId' = ${user.id}`, isNull(schema.authTokens.usedAt))).limit(1);
  return (
    <>
      {pending.length ? <p className="mb-6 rounded-xl border border-line bg-paper px-4 py-3 text-sm">{dict.app.dash.student.guardianPending}</p> : null}
      <StudentWorkspace data={data} viewer={user} locale={locale} dict={dict} />
    </>
  );
}

async function StudentCards({ ids, locale, dict, empty }: { ids: string[]; locale: Locale; dict: Dictionary; empty: string }) {
  const t = dict.app.dash;
  if (!ids.length) return <Empty>{empty}</Empty>;
  const db = await getDb();
  const students = await db.select({ id: schema.users.id, name: schema.users.name, grade: schema.users.grade }).from(schema.users).where(inArray(schema.users.id, ids)).orderBy(asc(schema.users.name));
  const tasks = await db.select({ studentId: schema.tasks.studentId, status: schema.tasks.status }).from(schema.tasks).where(inArray(schema.tasks.studentId, ids));
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {students.map((s) => {
        const mine = tasks.filter((x) => x.studentId === s.id);
        return (
          <li key={s.id}>
            <Link href={href(locale, `/dashboard/students/${s.id}`)} className="flex h-full items-center justify-between gap-4 rounded-xl border border-line bg-card p-4 transition-colors hover:border-ink">
              <span>
                <span className="block font-medium">{s.name}</span>
                <span className="num mt-0.5 block text-xs text-muted">{mine.length ? fmt(t.tasks.progress, { done: mine.filter((x) => x.status === "done").length, total: mine.length }) : t.tasks.title}</span>
              </span>
              <span className="text-sm font-medium text-ember-700">{t.open} →</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

async function ParentHome({ user, locale, dict }: HomeProps) {
  const t = dict.app.dash;
  const db = await getDb();
  const ids = await visibleStudentIds(db, user);
  const orders = await db.select().from(schema.orders).where(eq(schema.orders.userId, user.id)).orderBy(desc(schema.orders.createdAt)).limit(20);
  const items = dict.pricing.items as Record<string, { name: string } | undefined>;
  const dl = localeMeta[locale].dateLocale;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel id="students" title={t.parent.students}>
        <StudentCards ids={ids} locale={locale} dict={dict} empty={t.parent.noStudents} />
        <div className="mt-6 border-t border-line pt-5">
          <h3 className="font-medium">{t.parent.invite}</h3>
          <p className="mt-1 text-sm text-muted">{t.parent.inviteBody}</p>
          <ActionForm action={inviteStudent} errors={dict.app.errors} hidden={{ locale }} success={<p>{t.parent.inviteOk}</p>} className="mt-4 space-y-4">
            <Field label={t.parent.studentEmail} name="email" type="email" required maxLength={254} autoComplete="off" />
            <Submit pendingLabel={dict.app.form.sending}>{t.parent.inviteSubmit}</Submit>
          </ActionForm>
        </div>
      </Panel>
      <div className="space-y-5">
        <Panel id="billing" title={t.parent.billing}>
          {orders.length ? (
            <ul className="divide-y divide-line text-sm">
              {orders.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                  <span>
                    <span className="block font-medium">{items[o.packageSlug]?.name ?? o.packageSlug}</span>
                    <span className="num text-xs text-muted">{moment(o.createdAt, user.timezone, dl)}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="num">{formatPrice(o.amountCents, dl)}</span>
                    <Pill tone={o.status === "paid" ? "leaf" : o.status === "pending" ? "ember" : "plain"}>{t.parent.orderStatus[o.status]}</Pill>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>
              {t.parent.noOrders}{" "}
              <Link href={href(locale, "/pricing")} className="font-medium text-ember-700 underline underline-offset-2">
                {t.student.browse}
              </Link>
            </Empty>
          )}
        </Panel>
        <Panel id="can-see" title={t.parent.canSee}>
          <p className="text-sm leading-relaxed text-muted">{t.parent.canSeeBody}</p>
        </Panel>
      </div>
    </div>
  );
}

async function MentorHome({ user, locale, dict }: HomeProps) {
  const t = dict.app.dash;
  const db = await getDb();
  const ids = await visibleStudentIds(db, user);
  const dl = localeMeta[locale].dateLocale;
  // Confirmed bookings: everything still ahead, plus past ones the mentor has not yet marked.
  const { now, since } = bookingWindow();
  const bookings = await db
    .select()
    .from(schema.bookings)
    .where(and(user.isAdmin ? undefined : eq(schema.bookings.mentorId, user.id), eq(schema.bookings.status, "confirmed"), gte(schema.bookings.startsAt, since)))
    .orderBy(asc(schema.bookings.startsAt))
    .limit(40);
  const topics = dict.app.book.topics as Record<string, string>;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel id="students" title={t.mentor.students}>
        <StudentCards ids={ids} locale={locale} dict={dict} empty={t.mentor.noStudents} />
      </Panel>
      <Panel id="bookings" title={t.mentor.bookings}>
        {bookings.length ? (
          <ul className="divide-y divide-line text-sm">
            {bookings.map((b) => {
              const past = b.endsAt.getTime() < now;
              return (
                <li key={b.id} className="py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="num font-medium">{moment(b.startsAt, user.timezone, dl)}</span>
                    <Pill tone={b.kind === "session" ? "leaf" : "plain"}>{b.kind === "session" ? t.mentor.session : t.mentor.intro}</Pill>
                  </div>
                  <p className="mt-1">
                    {b.name} <span className="text-muted">· {dict.app.book.roles[b.bookerRole]}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {[b.studentGrade ? `${dict.app.book.grade}: ${b.studentGrade}` : null, b.country, b.topic ? (topics[b.topic] ?? b.topic) : null].filter(Boolean).join(" · ")}
                  </p>
                  {b.notes ? <p className="mt-1 whitespace-pre-line text-xs text-muted">{b.notes}</p> : null}
                  {past ? (
                    <form action={markBooking} className="mt-2 flex gap-2">
                      <input type="hidden" name="id" value={b.id} />
                      <button name="status" value="completed" className={quietButton}>
                        {t.mentor.markCompleted}
                      </button>
                      <button name="status" value="no_show" className={quietButton}>
                        {t.mentor.markNoShow}
                      </button>
                    </form>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty>{t.mentor.noBookings}</Empty>
        )}
      </Panel>
    </div>
  );
}
