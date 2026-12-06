import Link from "next/link";
import { FinalCta } from "@/components/home/sections";
import { Arrow, ButtonLink, PageHero, Section } from "@/components/ui/primitives";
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
      <PageHero media={heroPhoto(PAGE_PHOTO, dict)} eyebrow={t.page.eyebrow} title={t.page.title} body={t.page.body}>
        <ButtonLink href={href(locale, "/book")} arrow>
          {dict.site.nav.book}
        </ButtonLink>
        <ButtonLink href={href(locale, "/pricing")} variant="ghost">
          {dict.site.nav.pricing}
        </ButtonLink>
      </PageHero>
      <Section>
        <div className="space-y-20">
          {GROUPS.map((group) => {
            const slugs = Object.keys(serviceMeta).filter((s) => serviceMeta[s].group === group);
            return (
              <div key={group} className="grid gap-8 lg:grid-cols-[3fr_9fr] lg:gap-12">
                <div className="reveal">
                  <h2 className="display text-4xl">{t.page.groups[group].title}</h2>
                  <p className="mt-3 text-muted">{t.page.groups[group].body}</p>
                </div>
                <ul className="grid gap-4 sm:grid-cols-2">
                  {slugs.map((slug) => {
                    const s = t.items[slug as keyof typeof t.items];
                    return (
                      <li key={slug} className="reveal">
                        <Link href={href(locale, `/services/${slug}`)} className="card-x lift group flex h-full flex-col p-7">
                          <h3 className="text-xl font-semibold">{s.name}</h3>
                          <p className="mt-2 flex-1 leading-relaxed text-muted">{s.tagline}</p>
                          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-pine-700">
                            {dict.site.common.learnMore}
                            <Arrow className="transition-transform group-hover:translate-x-1" />
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </Section>
      <FinalCta locale={locale} dict={dict} title={t.page.notSure} body={t.page.notSureBody} />
    </>
  );
}
