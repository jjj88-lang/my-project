import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { Disclosure, Empty, Labeled, Panel, Pill, areaClass, moment, quietButton, smallButton } from "@/components/dash/ui";
import { fmt } from "@/components/ui/primitives";
import { href, localeMeta } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { addFeedback, saveEssayVersion, setEssayShare, setEssayStatus } from "@/server/actions/dashboard";
import { requireUser } from "@/server/auth";
import { can, relationTo } from "@/server/authz";
import { getDb, schema } from "@/server/db/client";

export const dynamic = "force-dynamic";

export default async function EssayPage({ params }: { params: Promise<{ locale: string; essayId: string }> }) {
  const { essayId } = await params;
  const { locale, dict } = await loadLocale(params);
  const user = await requireUser(locale);
  if (!z.uuid().safeParse(essayId).success) notFound();
  const db = await getDb();
  const [essay] = await db.select().from(schema.essays).where(eq(schema.essays.id, essayId)).limit(1);
  if (!essay) notFound();
  const rel = await relationTo(db, user, essay.studentId);
  // A parent may read an essay only when the student has shared it; everyone unrelated gets a 404.
  if (!can(user, rel, "essay:read", { essayShared: essay.sharedWithParents })) notFound();
  const canWrite = can(user, rel, "essay:write");
  const canShare = can(user, rel, "essay:share");
  const canFeedback = can(user, rel, "feedback:write");

  const versions = await db.select().from(schema.essayVersions).where(eq(schema.essayVersions.essayId, essay.id)).orderBy(desc(schema.essayVersions.version));
  const feedback = versions.length
    ? await db
        .select({ id: schema.essayFeedback.id, versionId: schema.essayFeedback.versionId, body: schema.essayFeedback.body, createdAt: schema.essayFeedback.createdAt, author: schema.users.name })
        .from(schema.essayFeedback)
        .innerJoin(schema.users, eq(schema.users.id, schema.essayFeedback.authorId))
        .where(inArray(schema.essayFeedback.versionId, versions.map((v) => v.id)))
        .orderBy(asc(schema.essayFeedback.createdAt))
    : [];
  const t = dict.app.dash.essays;
  const dl = localeMeta[locale].dateLocale;
  const back = rel.self ? "/dashboard" : `/dashboard/students/${essay.studentId}`;
  const latest = versions[0];

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-sm">
        <Link href={href(locale, `${back}#essays`)} className="tap text-muted underline underline-offset-2 hover:text-ink">
          {dict.app.dash.back}
        </Link>
      </p>
      <h1 className="display mt-2 text-4xl sm:text-5xl">{essay.title}</h1>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
        {essay.college ? <span>{essay.college}</span> : null}
        <Pill tone={essay.status === "final" ? "leaf" : essay.status === "in_review" ? "accent" : "plain"}>{t.status[essay.status as keyof typeof t.status] ?? essay.status}</Pill>
        <span>{essay.sharedWithParents ? t.shared : t.private}</span>
      </p>
      {essay.prompt ? (
        <blockquote className="mt-5 border-l-2 border-line pl-4 text-[0.95rem] leading-relaxed text-muted">
          <span className="eyebrow block text-muted">{t.prompt}</span>
          {essay.prompt}
        </blockquote>
      ) : null}
      <p className="mt-5 rounded-card border border-line bg-paper px-4 py-3 text-sm">{t.integrity}</p>

      <div className="mt-5 flex flex-wrap gap-3">
        {canShare ? (
          <form action={setEssayShare}>
            <input type="hidden" name="essayId" value={essay.id} />
            <input type="hidden" name="shared" value={essay.sharedWithParents ? "false" : "true"} />
            <button className={quietButton}>{essay.sharedWithParents ? t.unshare : t.share}</button>
          </form>
        ) : null}
        {canWrite || canFeedback ? (
          <form action={setEssayStatus} className="flex items-center gap-2">
            <input type="hidden" name="essayId" value={essay.id} />
            <label className="sr-only" htmlFor="status">
              {t.setStatus}
            </label>
            <select id="status" name="status" defaultValue={essay.status} className="h-9 rounded-card border border-line bg-card px-3 text-xs">
              {(["draft", "in_review", "final"] as const).map((s) => (
                <option key={s} value={s}>
                  {t.status[s]}
                </option>
              ))}
            </select>
            <button className={quietButton}>{t.setStatus}</button>
          </form>
        ) : null}
      </div>

      {canWrite ? (
        <div className="mt-6">
          <Panel id="draft" title={t.draft}>
            <form action={saveEssayVersion}>
              <input type="hidden" name="essayId" value={essay.id} />
              <Labeled label={t.draftHelp}>
                <textarea name="content" required maxLength={30000} defaultValue={latest?.content ?? ""} className={`${areaClass} min-h-72 font-serif text-base`} />
              </Labeled>
              <button className={`${smallButton} mt-3`}>{t.saveVersion}</button>
            </form>
          </Panel>
        </div>
      ) : null}

      <div className="mt-6 space-y-5">
        {versions.length ? (
          versions.map((v, i) => {
            const notes = feedback.filter((f) => f.versionId === v.id);
            return (
              <Panel key={v.id} id={`v${v.version}`} title={fmt(t.version, { n: v.version })} meta={`${fmt(t.words, { n: v.wordCount })} · ${moment(v.createdAt, user.timezone, dl)}`}>
                <details open={i === 0 && !canWrite}>
                  <summary className="cursor-pointer text-sm font-medium text-lamp">{t.draft}</summary>
                  <div className="mt-3 max-w-prose whitespace-pre-line font-serif text-[1.05rem] leading-relaxed">{v.content}</div>
                </details>
                <h3 className="eyebrow mt-5 text-muted">{t.feedback}</h3>
                {notes.length ? (
                  <ul className="mt-2 space-y-3">
                    {notes.map((f) => (
                      <li key={f.id} className="rounded-card border border-line bg-card px-4 py-3">
                        <p className="num text-xs text-muted">
                          {f.author} · {moment(f.createdAt, user.timezone, dl)}
                        </p>
                        <p className="mt-1 whitespace-pre-line text-[0.95rem] leading-relaxed">{f.body}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="mt-2">
                    <Empty>{t.noFeedback}</Empty>
                  </div>
                )}
                {canFeedback ? (
                  <Disclosure label={t.feedbackNew}>
                    <form action={addFeedback}>
                      <input type="hidden" name="versionId" value={v.id} />
                      <Labeled label={t.feedbackHelp}>
                        <textarea name="body" required maxLength={6000} className={areaClass} />
                      </Labeled>
                      <button className={`${smallButton} mt-3`}>{t.feedbackSubmit}</button>
                    </form>
                  </Disclosure>
                ) : null}
              </Panel>
            );
          })
        ) : (
          <Empty>{t.noVersions}</Empty>
        )}
      </div>
    </div>
  );
}
