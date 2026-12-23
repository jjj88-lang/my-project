import Link from "next/link";
import { ButtonLink, PageHero, Section, fmt } from "@/components/ui/primitives";
import { collegeBySlug, colleges, dataLabels, fmtInt, fmtPct, fmtUsd, satTotalRange, type College } from "@/lib/colleges";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta } from "@/lib/page";

type Params = { params: Promise<{ locale: string }>; searchParams: Promise<{ c?: string | string[] }> };
const MAX = 4;

export async function generateMetadata({ params }: Params) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/colleges/compare", dict.colleges.compare.metaTitle, dict.colleges.compare.metaDescription);
}

export default async function ComparePage({ params, searchParams }: Params) {
  const { locale, dict } = await loadLocale(params);
  const sp = await searchParams;
  const t = dict.colleges.compare;
  const d = dict.colleges.detail;
  const np = dict.site.common.notPublished;
  const requested = (Array.isArray(sp.c) ? sp.c : (sp.c ?? "").split(",")).flatMap((s) => s.split(",")).map((s) => s.trim()).filter(Boolean);
  const picked = [...new Set(requested)].map(collegeBySlug).filter((c): c is College => c !== undefined).slice(0, MAX);
  const sorted = [...colleges].sort((a, b) => a.shortName.localeCompare(b.shortName));

  const range = (lo: number | null, hi: number | null) => (lo !== null && hi !== null ? `${lo}–${hi}` : null);
  const sections: { title: string; rows: [string, (c: College) => string | null][] }[] = [
    {
      title: t.sections.admissions,
      rows: [
        [`${d.key.admitRate} · ${fmt(d.key.fall, { year: dataLabels.admissionsYear ?? "" })}`, (c) => fmtPct(c.admissions.rate)],
        [d.key.applicants, (c) => fmtInt(c.admissions.applied)],
        [t.satTotal, (c) => { const r = satTotalRange(c); return r ? `${r.lo}–${r.hi}` : null; }],
        [d.act, (c) => range(c.admissions.act25, c.admissions.act75)],
      ],
    },
    {
      title: t.sections.cost,
      rows: [
        [d.tuitionIn, (c) => fmtUsd(c.cost.tuitionInState)],
        [d.tuitionOut, (c) => fmtUsd(c.cost.tuitionOutOfState)],
        [`${d.coa} · ${dataLabels.costAcademicYear}`, (c) => fmtUsd(c.cost.costOfAttendance)],
        [d.net, (c) => fmtUsd(c.cost.avgNetPrice)],
        ...Object.entries(d.income).map(([k, label]): [string, (c: College) => string | null] => [`${d.net} · ${label}`, (c) => fmtUsd(c.cost.netPriceByIncome?.[k] ?? null)]),
        [d.debt, (c) => fmtUsd(c.aid.medianDebt)],
      ],
    },
    {
      title: t.sections.outcomes,
      rows: [
        [d.grad, (c) => fmtPct(c.outcomes.gradRate, 0)],
        [d.retention, (c) => fmtPct(c.enrollment.retentionRate, 0)],
        [d.earnings, (c) => fmtUsd(c.outcomes.medianEarnings10yr)],
      ],
    },
    {
      title: t.sections.size,
      rows: [
        [t.location, (c) => `${c.city}, ${c.state}`],
        [t.type, (c) => `${d.tags[c.control]} · ${d.tags[c.kind]}`],
        [d.undergrads, (c) => fmtInt(c.enrollment.undergraduate)],
        [d.ratio, (c) => (c.enrollment.studentFacultyRatio !== null ? fmt(d.ratioValue, { n: c.enrollment.studentFacultyRatio }) : null)],
      ],
    },
  ];

  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <Section className="!pt-12">
        {/* A plain GET form: works without JavaScript and keeps the selection in the URL. */}
        <form method="get" className="grid gap-4 rounded-card border border-line bg-card p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] lg:items-end">
          {Array.from({ length: MAX }, (_, i) => (
            <label key={i} className="block">
              <span className="eyebrow text-muted">{fmt(t.pick, { n: i + 1 })}</span>
              <select name="c" defaultValue={picked[i]?.slug ?? ""} className="mt-2 h-11 w-full rounded-card border border-line bg-paper px-4 text-[0.95rem]">
                <option value="">{t.none}</option>
                {sorted.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.shortName}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button type="submit" className="press min-h-11 rounded-card border border-ink bg-ink px-6 font-[650] text-paper hover:border-lamp hover:bg-lamp">
            {t.update}
          </button>
        </form>

        {picked.length < 2 ? (
          <p className="mt-10 rounded-card border border-dashed border-line p-10 text-center text-muted">{t.empty}</p>
        ) : (
          <div className="relative mt-10 overflow-x-auto">
            <table className="w-full min-w-[42rem] border-collapse text-left text-[0.95rem]">
              <thead>
                <tr>
                  <th scope="col" className="w-56 py-4 pr-4 align-bottom">
                    <span className="eyebrow text-muted">{t.metric}</span>
                  </th>
                  {picked.map((c) => (
                    <th key={c.slug} scope="col" className="px-4 py-4 align-bottom">
                      <Link href={href(locale, `/colleges/${c.slug}`)} className="display link-underline text-3xl font-normal">
                        {c.shortName}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              {sections.map((s) => (
                <tbody key={s.title}>
                  <tr>
                    <th scope="colgroup" colSpan={picked.length + 1} className="eyebrow border-b border-ink/25 pb-2 pt-8 text-lamp">
                      {s.title}
                    </th>
                  </tr>
                  {s.rows.map(([label, get]) => (
                    <tr key={label} className="border-b border-line">
                      <th scope="row" className="py-3 pr-4 font-normal text-muted">{label}</th>
                      {picked.map((c) => {
                        const v = get(c);
                        return (
                          <td key={c.slug} className={`px-4 py-3 ${v ? "num" : "text-sm text-muted"}`}>
                            {v ?? np}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        )}
        <p className="mt-8 text-sm leading-relaxed text-muted">
          {fmt(d.sourcesBody, { admYear: dataLabels.admissionsYear ?? "", costYear: dataLabels.costAcademicYear ?? "", retrieved: dataLabels.retrieved })}{" "}
          <Link href={href(locale, "/data-methodology")} className="link-underline font-medium text-lamp">
            {d.methodology}
          </Link>
        </p>
        <div className="mt-8">
          <ButtonLink href={href(locale, "/colleges")} variant="ghost">
            {d.back}
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
