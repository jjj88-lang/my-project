import { Blocks } from "@/components/site/Blocks";
import { ButtonLink, PageHero, Section, SectionHead, fmt } from "@/components/ui/primitives";
import { dataLabels, dataset } from "@/lib/colleges";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.pages.dataMethodology;
  return pageMeta(locale, "/data-methodology", t.metaTitle, t.metaDescription);
}

export default async function DataMethodologyPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.pages.dataMethodology;
  const years: [string, string][] = [
    [dict.colleges.detail.key.admitRate, fmt(dict.colleges.detail.key.fall, { year: dataLabels.admissionsYear ?? "" })],
    [dict.colleges.detail.scoresTitle, fmt(dict.colleges.detail.key.fall, { year: dataLabels.admissionsYear ?? "" })],
    [dict.colleges.detail.coa, `${dataLabels.costAcademicYear}`],
    [dict.colleges.detail.net, `${dataLabels.netPriceYear}`],
    [dict.colleges.detail.grad, `${dataLabels.completionYear}`],
    [dict.colleges.detail.debt, `${dataLabels.debtYear}`],
  ];
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body}>
        <ButtonLink href={href(locale, "/colleges")} arrow>
          {dict.colleges.page.eyebrow}
        </ButtonLink>
      </PageHero>
      <Section labelledBy="dm-sources">
        <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <SectionHead id="dm-sources" title={dict.colleges.detail.sourcesTitle} className="self-start lg:sticky lg:top-28" />
          <div className="space-y-8">
            <ul className="space-y-5">
              {Object.values(dataset.sources).map((s) => (
                <li key={s.url} className="border-t border-line pt-5">
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-underline text-lg font-medium">
                    {s.name}
                  </a>
                  <p className="num mt-1 break-all text-xs text-muted">{s.url}</p>
                </li>
              ))}
            </ul>
            <table className="w-full text-left text-[0.95rem]">
              <tbody>
                {years.map(([k, v]) => (
                  <tr key={k} className="border-t border-line">
                    <th scope="row" className="py-3 pr-4 font-normal text-muted">{k}</th>
                    <td className="num py-3 text-right">{v}</td>
                  </tr>
                ))}
                <tr className="border-t border-line">
                  <th scope="row" className="py-3 pr-4 font-normal text-muted">{dict.site.common.updated}</th>
                  <td className="num py-3 text-right">{dataLabels.retrieved}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </Section>
      <Blocks blocks={t.blocks} dict={dict} />
    </>
  );
}
