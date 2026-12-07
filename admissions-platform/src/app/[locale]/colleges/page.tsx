import Link from "next/link";
import { FinalCta } from "@/components/home/sections";
import { Explorer } from "@/components/colleges/Explorer";
import { slim } from "@/components/colleges/types";
import { PageHero, Section, fmt } from "@/components/ui/primitives";
import { REGION_BY_STATE, colleges, dataLabels } from "@/lib/colleges";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { heroPhoto } from "@/components/site/HeroPhoto";
import { Island } from "@/components/site/Island";

const PAGE_PHOTO = ["columbia", "princeton"];

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/colleges", dict.colleges.page.metaTitle, dict.colleges.page.metaDescription);
}

export default async function CollegesPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.colleges;
  const rows = colleges.map((c) => slim(c, REGION_BY_STATE[c.state] ?? null));
  return (
    <>
      <PageHero media={heroPhoto(PAGE_PHOTO, dict)} eyebrow={t.page.eyebrow} title={t.page.title} body={fmt(t.page.body, { count: colleges.length })} />
      <Section className="!pt-12">
        <Island name="Explorer" component={Explorer} props={{ rows, basePath: href(locale, "/colleges"), t: { ...t.explorer, notPublished: dict.site.common.notPublished, tags: t.detail.tags } }} />
        <p className="mt-10 border-t border-line pt-6 text-sm leading-relaxed text-muted">
          {fmt(t.detail.sourcesBody, { admYear: dataLabels.admissionsYear ?? "", costYear: dataLabels.costAcademicYear ?? "", retrieved: dataLabels.retrieved })}{" "}
          <Link href={href(locale, "/data-methodology")} className="link-underline font-medium text-pine-700">
            {t.detail.methodology}
          </Link>
        </p>
      </Section>
      <FinalCta locale={locale} dict={dict} />
    </>
  );
}
