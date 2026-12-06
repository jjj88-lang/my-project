import { BookingForm } from "@/components/booking/BookingForm";
import { ButtonLink, Check, PageHero, Section } from "@/components/ui/primitives";
import { brand } from "@/brand.config";
import { href, localeMeta } from "@/i18n/config";
import { loadLocale, pageMeta } from "@/lib/page";
import { getCurrentUser } from "@/server/auth";
import { getOpenSlots } from "@/server/booking";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ locale: string }>; searchParams: Promise<{ mentor?: string; kind?: string; focus?: string }> };

export async function generateMetadata({ params }: Params) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/book", dict.app.book.metaTitle, dict.app.book.metaDescription);
}

export default async function BookPage({ params, searchParams }: Params) {
  const { locale, dict } = await loadLocale(params);
  const sp = await searchParams;
  const t = dict.app.book;
  const user = await getCurrentUser();
  const kind = sp.kind === "session" && user ? "session" : "intro";
  const mentors = await getOpenSlots(kind);
  const initial = mentors.find((m) => m.founderSlug === sp.mentor)?.mentorId;
  const intro = dict.pricing.items["intro-consultation"];
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={kind === "session" ? t.sessionTitle : t.title} body={kind === "session" ? t.sessionBody : t.body} />
      {brand.stage === "preview" ? (
        <div role="note" className="border-b border-pine-600/30 bg-pine-600/10">
          <p className="container-x py-3 text-sm text-pine-700">{t.demoNotice}</p>
        </div>
      ) : null}
      <Section className="!pt-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-20">
          {mentors.length ? (
            <BookingForm
              mentors={mentors}
              app={dict.app}
              locale={locale}
              dateLocale={localeMeta[locale].dateLocale}
              initialMentor={initial}
              initialTopic={sp.focus === "lesson" ? "lesson_test" : "unsure"}
              kind={kind}
              defaults={user ? { name: user.name, email: user.email } : undefined}
              privacyHref={href(locale, "/legal/privacy")}
              privacyLabel={dict.site.footer.privacy}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-line p-10">
              <h2 className="display text-3xl">{t.noSlots}</h2>
              <p className="mt-3 text-muted">{t.noSlotsBody}</p>
              <ButtonLink href={href(locale, "/contact")} className="mt-6" arrow>
                {t.noSlotsCta}
              </ButtonLink>
            </div>
          )}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-line bg-card p-7">
              <h2 className="text-lg font-semibold">{intro.name}</h2>
              <p className="mt-1 text-muted">{intro.tagline}</p>
              <ul className="mt-5 space-y-2.5 text-[0.95rem]">
                {intro.includes.map((line) => (
                  <li key={line} className="flex gap-3">
                    <Check className="mt-1 text-pine-700" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-muted">{dict.site.common.noGuarantee}</p>
          </aside>
        </div>
      </Section>
    </>
  );
}
