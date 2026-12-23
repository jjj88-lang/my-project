import Link from "next/link";
import { FinalCta } from "@/components/site/FinalCta";
import { ButtonLink, PageHero, Section } from "@/components/ui/primitives";
import { serviceMeta } from "@/content/en/services";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { heroPhoto } from "@/components/site/HeroPhoto";

const PAGE_PHOTO = "cornell-4";

const GROUPS = ["mentorship", "testing", "writing", "strategy"] as const;

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/services", dict.services.page.metaTitle, dict.services.page.metaDescription);
}

export default async function ServicesPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.services;
  return (
    <>
      <PageHero media={heroPhoto(PAGE_PHOTO, dict)} title={t.page.title} body={t.page.body}>
        <ButtonLink href={href(locale, "/book")} variant="accent" size="lg">
          {dict.site.nav.book}
        </ButtonLink>
        <ButtonLink href={href(locale, "/pricing")} variant="ghost-dark" size="lg">
          {dict.site.nav.pricing}
        </ButtonLink>
      </PageHero>
      {/* One index to read down. Each group is named by a small label that holds beside its list while the list
          scrolls; the services themselves are the large lines, and each one is a link. Group name and service
          name are never set at the same size. */}
      <Section>
        {GROUPS.map((group) => {
          const slugs = Object.keys(serviceMeta).filter((s) => serviceMeta[s].group === group);
          return (
            <section key={group} aria-labelledby={`services-${group}`} className="grid gap-x-16 gap-y-6 border-t border-line py-12 first:border-t-0 first:pt-0 last:pb-0 sm:py-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
              <div className="self-start lg:sticky lg:top-28">
                <h2 id={`services-${group}`} className="kicker text-lg">
                  {t.page.groups[group].title}
                </h2>
                <p className="mt-2 max-w-[30ch] leading-relaxed text-muted">{t.page.groups[group].body}</p>
              </div>
              <ul className="border-t border-line">
                {slugs.map((slug) => {
                  const s = t.items[slug as keyof typeof t.items];
                  return (
                    <li key={slug} className="border-b border-line">
                      <Link href={href(locale, `/services/${slug}`)} className="group grid gap-x-12 gap-y-1.5 py-5 sm:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] sm:items-baseline sm:py-6">
                        <h3 className="display text-4xl transition-colors duration-200 group-hover:text-lamp xl:text-5xl">{s.name}</h3>
                        <p className="max-w-[44ch] leading-relaxed text-muted transition-colors duration-200 group-hover:text-ink/90">{s.tagline}</p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </Section>
      <FinalCta locale={locale} dict={dict} title={t.page.notSure} body={t.page.notSureBody} />
    </>
  );
}
