import { FinalCta } from "@/components/site/FinalCta";
import { Blocks } from "@/components/site/Blocks";
import { ButtonLink, PageHero } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { heroPhoto } from "@/components/site/HeroPhoto";

const PAGE_PHOTO = "cornell-2";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.pages.about;
  return pageMeta(locale, "/about", t.metaTitle, t.metaDescription);
}

export default async function AboutPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.pages.about;
  return (
    <>
      <PageHero media={heroPhoto(PAGE_PHOTO, dict)} eyebrow={t.eyebrow} title={t.title} body={t.body}>
        <ButtonLink href={href(locale, "/book")} arrow>
          {dict.site.nav.book}
        </ButtonLink>
        <ButtonLink href={href(locale, "/pricing")} variant="ghost">
          {dict.site.nav.pricing}
        </ButtonLink>
      </PageHero>
      {/* "Small on purpose, for now" opens on the falls the homepage opens on: where the trail starts. */}
      <Blocks blocks={t.blocks} dict={dict} scenes={{ 2: "cornell-4" }} />
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
