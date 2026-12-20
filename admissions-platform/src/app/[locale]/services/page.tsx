import Link from "next/link";
import { FinalCta } from "@/components/site/FinalCta";
import { ButtonLink, PageHero, Section, SectionHead } from "@/components/ui/primitives";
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
      {/* A list to read down, not a wall of cards: each group's name set large, each service one line that is a link. */}
      {GROUPS.map((group) => {
        const slugs = Object.keys(serviceMeta).filter((s) => serviceMeta[s].group === group);
        return (
          <Section key={group} labelledBy={`services-${group}`}>
            <SectionHead id={`services-${group}`} title={t.page.groups[group].title} body={t.page.groups[group].body} split />
            <ul className="mt-12 border-t border-line">
              {slugs.map((slug) => {
                const s = t.items[slug as keyof typeof t.items];
                return (
                  <li key={slug} className="border-b border-line">
                    <Link href={href(locale, `/services/${slug}`)} className="group grid gap-x-12 gap-y-1.5 py-5 sm:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] sm:items-baseline sm:py-6">
                      <h3 className="display text-4xl transition-colors duration-200 group-hover:text-lamp sm:text-5xl">{s.name}</h3>
                      <p className="max-w-[48ch] leading-relaxed text-muted">{s.tagline}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Section>
        );
      })}
      <FinalCta locale={locale} dict={dict} title={t.page.notSure} body={t.page.notSureBody} />
    </>
  );
}
