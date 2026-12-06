import Link from "next/link";
import type { Dictionary } from "@/content/en";
import { fmt } from "@/components/ui/primitives";
import { href, localeMeta, type Locale } from "@/i18n/config";
import { addActivity, addNote, addReport, addScore, addTask, createEssay, deleteActivity, deleteScore, deleteTask, sendMessage, toggleTask } from "@/server/actions/dashboard";
import type { StudentWorkspaceData } from "@/server/student-data";
import { Disclosure, Empty, Labeled, Panel, Pill, areaClass, day, inputClass, moment, quietButton, smallButton } from "./ui";

const TESTS = ["SAT", "ACT", "PSAT", "AP", "IB", "TOEFL", "IELTS", "Other"] as const;

/**
 * One student's workspace. The same component serves the student, a linked
 * parent, the assigned mentor and an admin: `data.allow()` decides which
 * sections and which forms each of them gets.
 */
export function StudentWorkspace({ data, viewer, locale, dict }: { data: StudentWorkspaceData; viewer: { id: string; timezone: string }; locale: Locale; dict: Dictionary }) {
  const t = dict.app.dash;
  const dl = localeMeta[locale].dateLocale;
  const sid = data.student.id;
  const hidden = <input type="hidden" name="studentId" value={sid} />;
  const items = dict.pricing.items as Record<string, { name: string } | undefined>;
  const active = data.enrollments.filter((e) => e.status === "active");
  const canSchedule = (data.rel.self || data.rel.parent) && active.some((e) => e.sessionsUsed < e.sessionsTotal);
  const tasks = data.tasks ?? [];
  const done = tasks.filter((x) => x.status === "done").length;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel id="overview" title={t.student.overview}>
        <dl className="space-y-4 text-sm">
          <div>
            <dt className="eyebrow text-muted">{t.student.mentor}</dt>
            <dd className="mt-1">{data.mentors.length ? data.mentors.map((m) => m.name).join(", ") : t.student.noMentor}</dd>
          </div>
          <div>
            <dt className="eyebrow text-muted">{t.student.program}</dt>
            <dd className="mt-1 space-y-3">
              {active.length ? (
                active.map((e) => (
                  <div key={e.id}>
                    <p className="font-medium">{items[e.packageSlug]?.name ?? e.packageSlug}</p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="img" aria-label={fmt(t.student.sessionsUsed, { used: e.sessionsUsed, total: e.sessionsTotal })}>
                      <div className="h-full rounded-full bg-pine-600" style={{ width: `${e.sessionsTotal ? Math.round((e.sessionsUsed / e.sessionsTotal) * 100) : 0}%` }} />
                    </div>
                    <p className="num mt-1.5 text-xs text-muted">{fmt(t.student.sessionsUsed, { used: e.sessionsUsed, total: e.sessionsTotal })}</p>
                  </div>
                ))
              ) : (
                <p>
                  {t.student.noEnrollment}{" "}
                  {data.rel.self || data.rel.parent ? (
                    <Link href={href(locale, "/pricing")} className="font-medium text-pine-700 underline underline-offset-2">
                      {t.student.browse}
                    </Link>
                  ) : null}
                </p>
              )}
            </dd>
          </div>
          <div>
            <dt className="eyebrow text-muted">{t.student.upcoming}</dt>
            <dd className="mt-1">
              {data.upcoming.length ? (
                <ul className="space-y-1.5">
                  {data.upcoming.map((b) => (
                    <li key={b.id} className="flex flex-wrap justify-between gap-x-4">
                      <span className="num">{moment(b.startsAt, viewer.timezone, dl)}</span>
                      <span className="text-muted">{b.mentorName}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                t.student.noUpcoming
              )}
              {canSchedule ? (
                <p className="mt-3">
                  <Link href={href(locale, "/book?kind=session")} className={smallButton}>
                    {t.student.bookSession}
                  </Link>
                </p>
              ) : null}
            </dd>
          </div>
        </dl>
      </Panel>

      {data.tasks ? (
        <Panel id="tasks" title={t.tasks.title} meta={tasks.length ? fmt(t.tasks.progress, { done, total: tasks.length }) : null}>
          {tasks.length ? (
            <ul className="divide-y divide-line">
              {tasks.map((task) => {
                const isDone = task.status === "done";
                const from = task.createdById && task.createdById !== sid ? data.creators.get(task.createdById) : null;
                return (
                  <li key={task.id} className="flex items-start gap-3 py-3">
                    {data.allow("tasks:toggle") ? (
                      <form action={toggleTask} className="pt-0.5">
                        <input type="hidden" name="taskId" value={task.id} />
                        <button aria-label={`${isDone ? t.tasks.markOpen : t.tasks.markDone}: ${task.title}`} className={`grid size-6 place-items-center rounded-md border text-xs ${isDone ? "border-leaf bg-leaf text-white" : "border-ink/40 bg-card hover:border-ink"}`}>
                          <span aria-hidden="true">{isDone ? "✓" : ""}</span>
                        </button>
                      </form>
                    ) : (
                      <span aria-hidden="true" className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border text-xs ${isDone ? "border-leaf bg-leaf text-white" : "border-line"}`}>
                        {isDone ? "✓" : ""}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={isDone ? "text-muted line-through" : "font-medium"}>
                        <span className="sr-only">{isDone ? `${t.tasks.done}: ` : `${t.tasks.open}: `}</span>
                        {task.title}
                      </p>
                      {task.detail ? <p className="mt-0.5 text-sm text-muted">{task.detail}</p> : null}
                      <p className="num mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
                        {task.dueDate ? (
                          <span>
                            {t.tasks.due}: {day(task.dueDate, dl)}
                          </span>
                        ) : null}
                        {from ? <span>{fmt(t.tasks.from, { name: from })}</span> : null}
                      </p>
                    </div>
                    {data.allow("tasks:delete") ? (
                      <form action={deleteTask}>
                        <input type="hidden" name="taskId" value={task.id} />
                        <button className={quietButton} aria-label={`${t.remove}: ${task.title}`}>
                          {t.remove}
                        </button>
                      </form>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty>{t.empty}</Empty>
          )}
          {data.allow("tasks:create") ? (
            <Disclosure label={t.tasks.new}>
              <form action={addTask} className="grid gap-3 sm:grid-cols-[1fr_11rem]">
                {hidden}
                <Labeled label={t.tasks.titleLabel}>
                  <input name="title" required maxLength={200} className={inputClass} />
                </Labeled>
                <Labeled label={t.tasks.due}>
                  <input name="dueDate" type="date" className={inputClass} />
                </Labeled>
                <Labeled label={t.tasks.detail} className="sm:col-span-2">
                  <input name="detail" maxLength={1000} className={inputClass} />
                </Labeled>
                <div className="sm:col-span-2">
                  <button className={smallButton}>{t.add}</button>
                </div>
              </form>
            </Disclosure>
          ) : null}
        </Panel>
      ) : null}

      {data.essays ? (
        <Panel id="essays" title={t.essays.title}>
          <p className="mb-3 text-xs leading-relaxed text-muted">{t.essays.integrity}</p>
          {data.essays.length ? (
            <ul className="divide-y divide-line">
              {data.essays.map((e) => {
                const readable = data.allow("essay:read") || (data.rel.parent && e.sharedWithParents);
                const body = (
                  <>
                    <span className="font-medium">{e.title}</span>
                    {e.college ? <span className="text-muted"> · {e.college}</span> : null}
                  </>
                );
                return (
                  <li key={e.id} className="py-3">
                    <p>
                      {readable ? (
                        <Link href={href(locale, `/dashboard/essays/${e.id}`)} className="underline decoration-line underline-offset-4 hover:decoration-ink">
                          {body}
                        </Link>
                      ) : (
                        body
                      )}
                    </p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                      <Pill tone={e.status === "final" ? "leaf" : e.status === "in_review" ? "accent" : "plain"}>{t.essays.status[e.status as keyof typeof t.essays.status] ?? e.status}</Pill>
                      <span className="num">{e.versions ? fmt(t.essays.versions, { n: e.versions }) : t.essays.noVersions}</span>
                      {data.rel.parent && !readable ? <span>{t.essays.parentPrivate}</span> : e.sharedWithParents ? <span>{t.essays.shared}</span> : null}
                    </p>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty>{t.empty}</Empty>
          )}
          {data.allow("essay:write") ? (
            <Disclosure label={t.essays.new}>
              <form action={createEssay} className="grid gap-3 sm:grid-cols-2">
                {hidden}
                <input type="hidden" name="locale" value={locale} />
                <Labeled label={t.essays.titleLabel}>
                  <input name="title" required maxLength={160} className={inputClass} />
                </Labeled>
                <Labeled label={t.essays.college}>
                  <input name="college" maxLength={120} className={inputClass} />
                </Labeled>
                <Labeled label={t.essays.prompt} className="sm:col-span-2">
                  <textarea name="prompt" maxLength={2000} className={areaClass} />
                </Labeled>
                <div className="sm:col-span-2">
                  <button className={smallButton}>{t.essays.create}</button>
                </div>
              </form>
            </Disclosure>
          ) : null}
        </Panel>
      ) : null}

      {data.scores ? (
        <Panel id="scores" title={t.scores.title}>
          {data.scores.length ? (
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-[26rem] text-left text-sm">
                <thead className="eyebrow text-muted">
                  <tr>
                    <th scope="col" className="pb-2 pr-3 font-normal">{t.scores.test}</th>
                    <th scope="col" className="pb-2 pr-3 font-normal">{t.scores.date}</th>
                    <th scope="col" className="pb-2 pr-3 text-right font-normal">{t.scores.total}</th>
                    <th scope="col" className="pb-2 font-normal">{t.scores.kind}</th>
                    {data.allow("scores:write") ? <td /> : null}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.scores.map((s) => (
                    <tr key={s.id}>
                      <th scope="row" className="py-2.5 pr-3 font-medium">
                        {s.test}
                        {s.detail ? <span className="block text-xs font-normal text-muted">{s.detail}</span> : null}
                      </th>
                      <td className="num py-2.5 pr-3 text-muted">{day(s.takenOn, dl)}</td>
                      <td className="num py-2.5 pr-3 text-right text-base">{s.total}</td>
                      <td className="py-2.5">
                        <Pill tone={s.kind === "official" ? "leaf" : "plain"}>{t.scores.kinds[s.kind as keyof typeof t.scores.kinds] ?? s.kind}</Pill>
                      </td>
                      {data.allow("scores:write") ? (
                        <td className="py-2.5 text-right">
                          <form action={deleteScore}>
                            <input type="hidden" name="id" value={s.id} />
                            <button className={quietButton} aria-label={`${t.remove}: ${s.test} ${s.total}`}>
                              {t.remove}
                            </button>
                          </form>
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty>{t.empty}</Empty>
          )}
          {data.allow("scores:write") ? (
            <Disclosure label={t.scores.new}>
              <form action={addScore} className="grid gap-3 sm:grid-cols-2">
                {hidden}
                <Labeled label={t.scores.test}>
                  <select name="test" className={inputClass}>
                    {TESTS.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </Labeled>
                <Labeled label={t.scores.kind}>
                  <select name="kind" className={inputClass}>
                    <option value="practice">{t.scores.kinds.practice}</option>
                    <option value="official">{t.scores.kinds.official}</option>
                  </select>
                </Labeled>
                <Labeled label={t.scores.date}>
                  <input name="takenOn" type="date" required className={inputClass} />
                </Labeled>
                <Labeled label={t.scores.total}>
                  <input name="total" type="number" inputMode="numeric" min={0} max={1600} required className={inputClass} />
                </Labeled>
                <Labeled label={t.scores.detail} className="sm:col-span-2">
                  <input name="detail" maxLength={300} className={inputClass} />
                </Labeled>
                <div className="sm:col-span-2">
                  <button className={smallButton}>{t.add}</button>
                </div>
              </form>
            </Disclosure>
          ) : null}
        </Panel>
      ) : null}

      {data.activities ? (
        <Panel id="activities" title={t.activities.title}>
          {data.activities.length ? (
            <ul className="divide-y divide-line">
              {data.activities.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-medium">
                      {a.name}
                      {a.role ? <span className="font-normal text-muted"> · {a.role}</span> : null}
                    </p>
                    {a.description ? <p className="mt-0.5 text-sm text-muted">{a.description}</p> : null}
                    <p className="num mt-1 text-xs text-muted">
                      {a.hoursPerWeek != null && a.weeksPerYear != null ? fmt(t.activities.summary, { h: a.hoursPerWeek, w: a.weeksPerYear }) : null}
                      {a.grades ? ` · ${a.grades}` : ""}
                    </p>
                  </div>
                  {data.allow("activities:write") ? (
                    <form action={deleteActivity}>
                      <input type="hidden" name="id" value={a.id} />
                      <button className={quietButton} aria-label={`${t.remove}: ${a.name}`}>
                        {t.remove}
                      </button>
                    </form>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{t.empty}</Empty>
          )}
          {data.allow("activities:write") ? (
            <Disclosure label={t.activities.new}>
              <form action={addActivity} className="grid gap-3 sm:grid-cols-2">
                {hidden}
                <Labeled label={t.activities.name}>
                  <input name="name" required maxLength={120} className={inputClass} />
                </Labeled>
                <Labeled label={t.activities.role}>
                  <input name="role" maxLength={120} className={inputClass} />
                </Labeled>
                <Labeled label={t.activities.description} className="sm:col-span-2">
                  <input name="description" maxLength={600} className={inputClass} />
                </Labeled>
                <Labeled label={t.activities.hours}>
                  <input name="hoursPerWeek" type="number" inputMode="numeric" min={0} max={100} className={inputClass} />
                </Labeled>
                <Labeled label={t.activities.weeks}>
                  <input name="weeksPerYear" type="number" inputMode="numeric" min={0} max={52} className={inputClass} />
                </Labeled>
                <Labeled label={t.activities.grades} className="sm:col-span-2">
                  <input name="grades" maxLength={40} className={inputClass} />
                </Labeled>
                <div className="sm:col-span-2">
                  <button className={smallButton}>{t.add}</button>
                </div>
              </form>
            </Disclosure>
          ) : null}
        </Panel>
      ) : null}

      {data.notes ? (
        <Panel id="notes" title={t.notes.title}>
          {data.notes.length ? (
            <ul className="space-y-5">
              {data.notes.map((n) => (
                <li key={n.id} className="border-l-2 border-pine-600 pl-4">
                  <p className="num text-xs text-muted">
                    {day(n.heldOn, dl)} · {n.mentorName}
                  </p>
                  <p className="mt-1 whitespace-pre-line text-[0.95rem] leading-relaxed">{n.summary}</p>
                  {n.nextSteps ? (
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">
                      <span className="font-semibold">{t.notes.nextLabel}:</span> {n.nextSteps}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{t.empty}</Empty>
          )}
          {data.allow("notes:write") ? (
            <Disclosure label={t.notes.new}>
              <form action={addNote} className="grid gap-3">
                {hidden}
                <Labeled label={t.notes.date} className="sm:max-w-48">
                  <input name="heldOn" type="date" required className={inputClass} />
                </Labeled>
                <Labeled label={t.notes.summary}>
                  <textarea name="summary" required maxLength={3000} className={areaClass} />
                </Labeled>
                <Labeled label={t.notes.next}>
                  <textarea name="nextSteps" maxLength={2000} className={areaClass} />
                </Labeled>
                <div>
                  <button className={smallButton}>{t.add}</button>
                </div>
              </form>
            </Disclosure>
          ) : null}
        </Panel>
      ) : null}

      {data.reports ? (
        <Panel id="reports" title={t.reports.title}>
          {data.reports.length ? (
            <ul className="space-y-5">
              {data.reports.map((r) => (
                <li key={r.id}>
                  <p className="font-medium">{r.period}</p>
                  <p className="num text-xs text-muted">
                    {moment(r.createdAt, viewer.timezone, dl)} · {r.mentorName}
                  </p>
                  <p className="mt-2 whitespace-pre-line text-[0.95rem] leading-relaxed">{r.body}</p>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{t.empty}</Empty>
          )}
          {data.allow("reports:write") ? (
            <Disclosure label={t.reports.new}>
              <form action={addReport} className="grid gap-3">
                {hidden}
                <Labeled label={t.reports.period}>
                  <input name="period" required maxLength={60} className={inputClass} />
                </Labeled>
                <Labeled label={t.reports.body}>
                  <textarea name="body" required maxLength={8000} aria-describedby="report-help" className={`${areaClass} min-h-40`} />
                </Labeled>
                <p id="report-help" className="text-xs text-muted">
                  {t.reports.bodyHelp}
                </p>
                <div>
                  <button className={smallButton}>{t.add}</button>
                </div>
              </form>
            </Disclosure>
          ) : null}
        </Panel>
      ) : null}

      {data.messages ? (
        <Panel id="messages" title={t.messages.title}>
          <p className="mb-4 text-xs leading-relaxed text-muted">{t.messages.body}</p>
          {data.messages.length ? (
            <ol className="space-y-3">
              {data.messages.map((m) => {
                const mine = m.authorId === viewer.id;
                return (
                  <li key={m.id} className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[0.95rem] ${mine ? "ml-auto bg-pine-600 text-white" : "border border-line bg-card"}`}>
                    <p className={`num text-xs ${mine ? "text-paper/70" : "text-muted"}`}>
                      {m.authorName} · {t.roles[m.authorRole as keyof typeof t.roles] ?? m.authorRole} · {moment(m.createdAt, viewer.timezone, dl)}
                    </p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed">{m.body}</p>
                  </li>
                );
              })}
            </ol>
          ) : (
            <Empty>{t.messages.empty}</Empty>
          )}
          {data.allow("messages:write") ? (
            <form action={sendMessage} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
              {hidden}
              <Labeled label={t.messages.placeholder} className="flex-1">
                <textarea name="body" required maxLength={3000} className={`${areaClass} min-h-20`} />
              </Labeled>
              <button className={smallButton}>{t.messages.send}</button>
            </form>
          ) : null}
        </Panel>
      ) : null}
    </div>
  );
}
