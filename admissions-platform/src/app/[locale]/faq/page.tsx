import { FinalCta } from "@/components/site/FinalCta";
import { FaqJsonLd, FaqList } from "@/components/ui/Faq";
import { ButtonLink, PageHero, Section } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/faq", dict.pages.faq.metaTitle, dict.pages.faq.metaDescription);
}

export default async function FaqPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.pages.faq;
  return (
    <>
      <FaqJsonLd items={t.groups.flatMap((g) => g.items)} />
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body}>
        <ButtonLink href={href(locale, "/contact")} variant="ghost" arrow>
          {dict.site.nav.contact}
        </ButtonLink>
      </PageHero>
      <Section>
        <div className="space-y-20">
          {t.groups.map((g) => (
            <div key={g.title} className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
              <h2 className="display self-start text-5xl lg:sticky lg:top-28">{g.title}</h2>
              <FaqList items={g.items} />
            </div>
          ))}
        </div>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
