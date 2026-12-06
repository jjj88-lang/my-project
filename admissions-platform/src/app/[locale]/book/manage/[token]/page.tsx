import { eq } from "drizzle-orm";
import { RescheduleForm } from "@/components/booking/RescheduleForm";
import { ButtonLink, PageHero, Section, Tag, fmt } from "@/components/ui/primitives";
import { href, localeMeta } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { cancelBookingAction } from "@/server/actions/booking";
import { canChange, findBookingByToken, getOpenSlots } from "@/server/booking";
import { getDb, schema } from "@/server/db/client";
import { formatInZone } from "@/server/time";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
type Params = { params: Promise<{ locale: string; token: string }>; searchParams: Promise<{ error?: string }> };

export default async function ManageBookingPage({ params, searchParams }: Params) {
  const { token } = await params;
  const { locale, dict } = await loadLocale(params);
  const sp = await searchParams;
  const t = dict.app.book;
  const b = await findBookingByToken(token);
  if (!b) {
    return (
      <>
        <PageHero eyebrow={t.eyebrow} title={t.manageTitle} body={t.notFound} />
        <Section>
          <ButtonLink href={href(locale, "/book")} arrow>
            {t.bookAnother}
          </ButtonLink>
        </Section>
      </>
    );
  }
  const db = await getDb();
  const [mentor] = await db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, b.mentorId)).limit(1);
  const changeable = canChange(b);
  const slots = changeable ? await getOpenSlots(b.kind, { mentorIds: [b.mentorId] }) : [];
  const minutes = Math.round((b.endsAt.getTime() - b.startsAt.getTime()) / 60000);
  const errors = dict.app.errors as Record<string, string>;
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.manageTitle} />
      <Section className="!pt-14">
        <div className="max-w-3xl">
          {sp.error ? (
            <p role="alert" className="mb-6 rounded-xl border border-pine-600/40 bg-pine-600/10 px-4 py-3 text-sm text-pine-700">
              {errors[sp.error] ?? errors.generic}
            </p>
          ) : null}
          <div className="rounded-2xl border border-line bg-card p-7">
            <Tag tone={b.status === "confirmed" ? "leaf" : "neutral"}>{t.status[b.status]}</Tag>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="eyebrow text-muted">{t.when}</dt>
                <dd className="mt-1 text-lg">{formatInZone(b.startsAt, b.timezone, localeMeta[locale].dateLocale)}</dd>
                <dd className="text-sm text-muted">
                  {b.timezone.replace(/_/g, " ")} · {fmt(t.minutes, { n: minutes })}
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-muted">{t.who}</dt>
                <dd className="mt-1 text-lg">{mentor?.name}</dd>
              </div>
            </dl>
            {b.status === "confirmed" ? (
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={`/api/bookings/${token}/ics`} className="inline-flex min-h-11 items-center rounded-full bg-pine-600 px-5 font-medium text-white hover:bg-pine-700">
                  {t.addToCalendar}
                </a>
              </div>
            ) : null}
            {b.status === "cancelled" ? <p className="mt-5 text-muted">{t.cancelled}</p> : null}
          </div>

          {b.status === "confirmed" && !changeable ? <p className="mt-6 text-sm text-muted">{errors.too_late}</p> : null}
          {changeable ? (
            <>
              <section className="mt-12">
                <h2 className="display text-3xl">{t.reschedule}</h2>
                <p className="mt-2 text-muted">{t.rescheduleBody}</p>
                <div className="mt-6">
                  {slots.length ? <RescheduleForm mentors={slots} app={dict.app} locale={locale} dateLocale={localeMeta[locale].dateLocale} token={token} /> : <p className="text-muted">{t.noSlots}</p>}
                </div>
              </section>
              <section className="mt-12 border-t border-line pt-8">
                <h2 className="display text-3xl">{t.cancel}</h2>
                <p className="mt-2 text-sm text-muted">{t.changeWindow}</p>
                <form action={cancelBookingAction} className="mt-5">
                  <input type="hidden" name="token" value={token} />
                  <input type="hidden" name="locale" value={locale} />
                  <button type="submit" className="inline-flex min-h-11 items-center rounded-full border border-pine-600 px-5 font-medium text-pine-700 hover:bg-pine-600/10">
                    {t.cancelConfirm}
                  </button>
                </form>
              </section>
            </>
          ) : null}
          {b.status !== "confirmed" ? (
            <div className="mt-8">
              <ButtonLink href={href(locale, "/book")} arrow>
                {t.bookAnother}
              </ButtonLink>
            </div>
          ) : null}
        </div>
      </Section>
    </>
  );
}
