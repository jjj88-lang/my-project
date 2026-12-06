import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq, sql } from "drizzle-orm";
import { Empty, Panel, Pill, moment, quietButton } from "@/components/dash/ui";
import { fmt } from "@/components/ui/primitives";
import { formatPrice } from "@/data/pricing";
import { href, localeMeta } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { ActionForm, Checkbox, Field, Submit } from "@/components/forms/ActionForm";
import { assignMentor, eraseAccount, markHandled, setUserStatus } from "@/server/actions/dashboard";
import { requireUser } from "@/server/auth";
import { audit } from "@/server/audit";
import { getDb, schema } from "@/server/db/client";

export const dynamic = "force-dynamic";

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, dict } = await loadLocale(params);
  const user = await requireUser(locale);
  if (!user.isAdmin) {
    await audit({ actorId: user.id, action: "authz.denied", meta: { permission: "admin" } });
    notFound();
  }
  const db = await getDb();
  const t = dict.app.dash.admin;
  const dl = localeMeta[locale].dateLocale;
  const when = (d: Date) => moment(d, user.timezone, dl);

  const users = await db.select().from(schema.users).orderBy(asc(schema.users.role), asc(schema.users.name)).limit(300);
  const mentors = users.filter((u) => u.role === "mentor" && u.status === "active");
  const assignments = await db.select().from(schema.mentorAssignments);
  const bookings = await db.select().from(schema.bookings).orderBy(desc(schema.bookings.startsAt)).limit(30);
  const contact = await db.select().from(schema.contactMessages).orderBy(desc(schema.contactMessages.createdAt)).limit(30);
  const privacy = await db.select().from(schema.privacyRequests).orderBy(desc(schema.privacyRequests.createdAt)).limit(30);
  const orders = await db.select({ o: schema.orders, buyer: schema.users.name }).from(schema.orders).innerJoin(schema.users, eq(schema.users.id, schema.orders.userId)).orderBy(desc(schema.orders.createdAt)).limit(30);
  const outbox = await db.select().from(schema.emailOutbox).orderBy(desc(schema.emailOutbox.createdAt)).limit(30);
  const logs = await db.select().from(schema.auditLogs).orderBy(desc(schema.auditLogs.createdAt)).limit(60);
  const [{ n: subscribers }] = await db.select({ n: sql<number>`count(*)::int` }).from(schema.newsletterSubscribers).where(eq(schema.newsletterSubscribers.status, "confirmed"));
  const nameOf = new Map(users.map((u) => [u.id, u.name]));
  const items = dict.pricing.items as Record<string, { name: string } | undefined>;
  const roles = dict.app.dash.roles;

  return (
    <div className="space-y-5">
      <h1 className="sr-only">{dict.app.dash.nav.admin}</h1>
      <Panel id="users" title={t.users} meta={fmt(t.counts, { n: users.length })}>
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <tbody className="divide-y divide-line">
              {users.map((u) => {
                const assigned = assignments.filter((a) => a.studentId === u.id);
                return (
                  <tr key={u.id} className="align-top">
                    <th scope="row" className="py-3 pr-4 font-medium">
                      {u.role === "student" ? (
                        <Link href={href(locale, `/dashboard/students/${u.id}`)} className="underline decoration-line underline-offset-4 hover:decoration-ink">
                          {u.name}
                        </Link>
                      ) : (
                        u.name
                      )}
                      <span className="num block text-xs font-normal text-muted">{u.email}</span>
                    </th>
                    <td className="py-3 pr-4">
                      <Pill>{u.isAdmin ? `${roles[u.role]} · ${roles.admin}` : roles[u.role]}</Pill>
                      {u.status === "disabled" ? <span className="ml-2 text-xs text-pine-700">{t.disabled}</span> : null}
                    </td>
                    <td className="py-3 pr-4">
                      {u.role === "student" ? (
                        <div className="space-y-2">
                          {assigned.map((a) => (
                            <form key={a.mentorId} action={assignMentor} className="flex items-center gap-2">
                              <input type="hidden" name="studentId" value={u.id} />
                              <input type="hidden" name="mentorId" value={a.mentorId} />
                              <input type="hidden" name="remove" value="1" />
                              <span>{nameOf.get(a.mentorId)}</span>
                              <button className={quietButton} aria-label={`${t.unassign}: ${nameOf.get(a.mentorId)} / ${u.name}`}>
                                {t.unassign}
                              </button>
                            </form>
                          ))}
                          <form action={assignMentor} className="flex items-center gap-2">
                            <input type="hidden" name="studentId" value={u.id} />
                            <label className="sr-only" htmlFor={`m-${u.id}`}>
                              {t.assign}: {u.name}
                            </label>
                            <select id={`m-${u.id}`} name="mentorId" className="h-9 rounded-full border border-line bg-card px-3 text-xs">
                              {mentors.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name}
                                </option>
                              ))}
                            </select>
                            <button className={quietButton}>{t.assignSubmit}</button>
                          </form>
                        </div>
                      ) : null}
                    </td>
                    <td className="py-3 text-right">
                      {u.id !== user.id ? (
                        <form action={setUserStatus}>
                          <input type="hidden" name="userId" value={u.id} />
                          <input type="hidden" name="status" value={u.status === "active" ? "disabled" : "active"} />
                          <button className={quietButton} aria-label={`${u.status === "active" ? t.disable : t.enable}: ${u.name}`}>
                            {u.status === "active" ? t.disable : t.enable}
                          </button>
                        </form>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-2">
        <Panel id="bookings" title={t.bookings}>
          {bookings.length ? (
            <ul className="divide-y divide-line text-sm">
              {bookings.map((b) => (
                <li key={b.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
                  <span>
                    <span className="num">{when(b.startsAt)}</span> · {b.name} <span className="text-muted">→ {nameOf.get(b.mentorId)}</span>
                  </span>
                  <Pill tone={b.status === "confirmed" ? "leaf" : "plain"}>{dict.app.book.status[b.status]}</Pill>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{dict.app.dash.empty}</Empty>
          )}
        </Panel>

        <Panel id="orders" title={t.orders}>
          {orders.length ? (
            <ul className="divide-y divide-line text-sm">
              {orders.map(({ o, buyer }) => (
                <li key={o.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
                  <span>
                    {items[o.packageSlug]?.name ?? o.packageSlug} <span className="text-muted">· {buyer} · {o.provider}</span>
                    <span className="num block text-xs text-muted">{when(o.createdAt)}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="num">{formatPrice(o.amountCents, dl)}</span>
                    <Pill tone={o.status === "paid" ? "leaf" : o.status === "pending" ? "accent" : "plain"}>{dict.app.dash.parent.orderStatus[o.status]}</Pill>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{dict.app.dash.empty}</Empty>
          )}
        </Panel>

        <Panel id="contact" title={t.contact}>
          {contact.length ? (
            <ul className="divide-y divide-line text-sm">
              {contact.map((c) => (
                <li key={c.id} className="py-3">
                  <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="font-medium">
                      {c.name} <span className="num font-normal text-muted">{c.email}</span>
                    </span>
                    <Pill tone={c.status === "new" ? "accent" : "plain"}>{c.topic}</Pill>
                  </p>
                  <p className="mt-1 whitespace-pre-line text-muted">{c.message}</p>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="num text-xs text-muted">{when(c.createdAt)}</span>
                    {c.status === "new" ? (
                      <form action={markHandled}>
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="kind" value="contact" />
                        <button className={quietButton}>{t.markHandled}</button>
                      </form>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{dict.app.dash.empty}</Empty>
          )}
        </Panel>

        <Panel id="privacy" title={t.privacy}>
          {privacy.length ? (
            <ul className="divide-y divide-line text-sm">
              {privacy.map((p) => (
                <li key={p.id} className="py-3">
                  <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="font-medium">
                      {p.name} <span className="num font-normal text-muted">{p.email}</span>
                    </span>
                    <Pill tone={p.status === "done" ? "plain" : "accent"}>{dict.app.privacyRequests.kinds[p.kind]}</Pill>
                  </p>
                  {p.details ? <p className="mt-1 whitespace-pre-line text-muted">{p.details}</p> : null}
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <span className="num text-xs text-muted">{when(p.createdAt)}</span>
                    {p.status !== "done" ? (
                      <form action={markHandled}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="kind" value="privacy" />
                        <button className={quietButton}>{t.markHandled}</button>
                      </form>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{dict.app.dash.empty}</Empty>
          )}
          <details className="mt-5 border-t border-line pt-4">
            <summary className="cursor-pointer text-sm font-medium">{t.erase}</summary>
            <p className="mt-2 text-xs leading-relaxed text-muted">{t.eraseBody}</p>
            <ActionForm action={eraseAccount} errors={dict.app.errors} success={<p>{t.eraseDone}</p>} className="mt-4 space-y-4">
              <Field label={t.eraseEmail} name="email" type="email" required maxLength={254} autoComplete="off" />
              <Checkbox name="confirm">{t.eraseConfirm}</Checkbox>
              <Submit pendingLabel={dict.app.form.sending}>{t.eraseSubmit}</Submit>
            </ActionForm>
          </details>
        </Panel>

        <Panel id="outbox" title={t.outbox} meta={`${t.newsletter}: ${subscribers}`}>
          <p className="mb-3 text-xs leading-relaxed text-muted">{t.outboxBody}</p>
          {outbox.length ? (
            <ul className="divide-y divide-line text-sm">
              {outbox.map((m) => (
                <li key={m.id} className="py-2.5">
                  <details>
                    <summary className="cursor-pointer">
                      <span className="font-medium">{m.subject}</span>{" "}
                      <span className="num text-xs text-muted">
                        → {m.toEmail} · {m.status} · {when(m.createdAt)}
                      </span>
                    </summary>
                    <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-card p-3 text-xs leading-relaxed">{m.body}</pre>
                  </details>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{dict.app.dash.empty}</Empty>
          )}
        </Panel>

        <Panel id="audit" title={t.audit}>
          {logs.length ? (
            <ul className="num max-h-[32rem] space-y-1.5 overflow-y-auto text-xs" tabIndex={0} aria-label={t.audit}>
              {logs.map((l) => (
                <li key={l.id} className="flex flex-wrap gap-x-3">
                  <span className="text-muted">{when(l.createdAt)}</span>
                  <span className="font-medium">{l.action}</span>
                  <span className="text-muted">{l.actorId ? (nameOf.get(l.actorId) ?? "user") : "system"}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{dict.app.dash.empty}</Empty>
          )}
        </Panel>
      </div>
    </div>
  );
}
