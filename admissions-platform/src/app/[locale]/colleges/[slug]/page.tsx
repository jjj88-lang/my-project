import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { FinalCta } from "@/components/site/FinalCta";
import { ButtonLink, Rise, Section, SectionHead, Tag, buttonClass, fmt } from "@/components/ui/primitives";
import { photoCredit } from "@/components/site/HeroPhoto";
import { collegeBySlug, colleges, dataLabels, fmtInt, fmtPct, fmtUsd } from "@/lib/colleges";
import { photoFor } from "@/lib/photos";
import { href, locales } from "@/i18n/config";
import { jsonLd, loadLocale, pageMeta } from "@/lib/page";

type Params = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return locales.flatMap((locale) => colleges.map((c) => ({ locale, slug: c.slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const { locale, dict } = await loadLocale(params);
  const c = collegeBySlug(slug);
  if (!c) return {};
  const d = dict.colleges.detail;
  const desc = `${c.name}: ${d.key.admitRate.toLowerCase()} ${fmtPct(c.admissions.rate) ?? "—"}, ${d.key.cost.toLowerCase()} ${fmtUsd(c.cost.costOfAttendance) ?? "—"}. ${dict.colleges.page.metaDescription}`;
  return pageMeta(locale, `/colleges/${c.slug}`, c.name, desc);
}

function RangeBar({ label, lo, hi, min, max }: { label: string; lo: number; hi: number; min: number; max: number }) {
  const left = ((lo - min) / (max - min)) * 100;
  const width = Math.max(1.5, ((hi - lo) / (max - min)) * 100);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span>{label}</span>
        <span className="num text-lg">
          {lo}–{hi}
        </span>
      </div>
      <div className="relative mt-2 h-2 rounded-card bg-ink/10" role="img" aria-label={`${label}: ${lo}–${hi} (${min}–${max})`}>
        <span className="absolute inset-y-0 rounded-card bg-ink" style={{ left: `${left}%`, width: `${width}%` }} />
      </div>
      <div className="num mt-1 flex justify-between text-[0.7rem] text-muted">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

function Bars({ rows, max, format }: { rows: { label: string; value: number | null }[]; max: number; format: (v: number) => string }) {
  return (
    <ul className="space-y-3.5">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,11rem)_1fr_auto] items-center gap-3 text-[0.95rem]">
          <span className="text-ink/85">{r.label}</span>
          <span className="h-2 bg-ink/15" aria-hidden="true">
            {r.value !== null ? <span className="block h-2 bg-ink" style={{ width: `${Math.max(1.5, (r.value / max) * 100)}%` }} /> : null}
          </span>
          <span className="num min-w-16 text-right">{r.value !== null ? format(r.value) : "—"}</span>
        </li>
      ))}
    </ul>
  );
}

function Fact({ label, value, note, np, wide = false }: { label: string; value: string | null; note?: string; np: string; wide?: boolean }) {
  return (
    <div className={`border-t border-line py-4 ${wide ? "col-span-2" : ""}`}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={value ? "display num mt-2 text-3xl sm:text-4xl" : "mt-1 text-muted"}>{value ?? np}</dd>
      {note ? <dd className="mt-1 text-xs leading-relaxed text-muted">{note}</dd> : null}
    </div>
  );
}

export default async function CollegePage({ params }: Params) {
  const { slug } = await params;
  const { locale, dict } = await loadLocale(params);
  const c = collegeBySlug(slug);
  if (!c) notFound();
  const d = dict.colleges.detail;
  const np = dict.site.common.notPublished;
  const a = c.admissions;
  const admYear = dataLabels.admissionsYear ?? "";
  const yieldRate = a.admitted && a.enrolled ? a.enrolled / a.admitted : null;
  const policy = a.ipedsTestRequirementCode !== null ? (d.policy as Record<string, string>)[String(a.ipedsTestRequirementCode)] : undefined;
  const hasScores = a.satRw25 !== null || a.act25 !== null;
  const incomeRows = c.cost.netPriceByIncome
    ? Object.entries(d.income).map(([k, label]) => ({ label, value: c.cost.netPriceByIncome?.[k] ?? null }))
    : [];
  const incomeMax = Math.max(...incomeRows.map((r) => r.value ?? 0), 1);
  const samePrice = c.cost.tuitionInState === c.cost.tuitionOutOfState;
  const photo = photoFor(c.slug);
  const key: [string, string | null, string][] = [
    [d.key.admitRate, fmtPct(a.rate), fmt(d.key.fall, { year: admYear })],
    [d.key.applicants, fmtInt(a.applied), fmt(d.key.fall, { year: admYear })],
    [d.key.cost, fmtUsd(c.cost.costOfAttendance), dataLabels.costAcademicYear ?? ""],
    [d.key.net, fmtUsd(c.cost.avgNetPrice), String(dataLabels.netPriceYear ?? "")],
    [d.key.grad, fmtPct(c.outcomes.gradRate, 0), String(dataLabels.completionYear ?? "")],
    [d.key.earnings, fmtUsd(c.outcomes.medianEarnings10yr), ""],
  ];
  const ld = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: c.name,
    address: { "@type": "PostalAddress", addressLocality: c.city, addressRegion: c.state, addressCountry: "US" },
    ...(c.websiteUrl ? { url: c.websiteUrl } : {}),
  };
  const ext = (url: string, label: ReactNode) => (
    <a href={url} target="_blank" rel="noopener noreferrer" className={buttonClass(photo ? "ghost-dark" : "ghost", "md", "gap-2")}>
      {label}
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 8.5l5-5M4.5 3.5h4v4" />
      </svg>
    </a>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      {/* The college's name as a title card over its photograph, held dark; the six key figures on a slate beneath. */}
      <div className={`relative isolate -mt-[var(--bar)] overflow-clip ${photo ? "flex min-h-[min(80svh,46rem)] flex-col justify-end" : ""}`}>
        {photo ? (
          <>
            <div className="absolute inset-0 -z-20">
              <Image src={photo.file} alt="" fill quality={60} loading="eager" fetchPriority="high" sizes="(max-width: 899px) 70vw, 100vw" className="still settle object-cover" style={{ objectPosition: photo.focus }} />
            </div>
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(9_12_17/0.62)_0%,rgb(9_12_17/0)_26%),linear-gradient(180deg,rgb(9_12_17/0)_22%,rgb(9_12_17/0.8)_68%,#090c11_100%),linear-gradient(rgb(13_27_56/0.32),rgb(13_27_56/0.32))]" />
          </>
        ) : null}
        <div className={`container-x pb-10 ${photo ? "pt-[calc(var(--bar)+7rem)]" : "pt-[calc(var(--bar)+3rem)]"}`}>
          <Link href={href(locale, "/colleges")} className="link-underline inline-block py-2.5 text-sm font-semibold">
            {d.back}
          </Link>
          <h1 className="display t-title mt-4 max-w-[12em]">
            <Rise text={c.name} />
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <p className="text-lg text-ink/90">
              {c.city}, {c.state}
            </p>
            <div className="flex flex-wrap gap-2">
              {c.groups.includes("ivy") ? <Tag tone="accent">{d.tags.ivy}</Tag> : null}
              <Tag>{d.tags[c.control]}</Tag>
              <Tag>{d.tags[c.kind]}</Tag>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {c.websiteUrl ? ext(c.websiteUrl, d.official) : null}
            {c.netPriceCalculatorUrl ? ext(c.netPriceCalculatorUrl, d.npc) : null}
            <ButtonLink href={href(locale, `/colleges/compare?c=${c.slug}`)} variant={photo ? "ghost-dark" : "ghost"}>
              {d.compare}
            </ButtonLink>
          </div>
          {photo ? (
            <p className="mt-8 max-w-[72ch] text-[0.6875rem] leading-snug text-ink/70">
              {photoCredit(photo, dict).line}{" "}
              <Link href={href(locale, "/photo-credits")} className="underline underline-offset-2 hover:text-ink">
                {dict.site.footer.photoCredits}
              </Link>
            </p>
          ) : null}
        </div>
      </div>
      <dl className="container-x grid grid-cols-2 border-y border-line md:grid-cols-3 lg:grid-cols-6">
        {key.map(([label, value, year]) => (
          <div key={label} className="border-line py-5 pr-4 max-lg:[&:nth-child(n+3)]:border-t md:max-lg:[&:nth-child(3)]:border-t-0 lg:border-l lg:pl-6 lg:first:border-l-0 lg:first:pl-0">
            <dt className="text-xs font-semibold text-muted">{label}</dt>
            <dd className={value ? "display num mt-2 whitespace-nowrap text-3xl sm:text-4xl lg:text-3xl 2xl:text-4xl" : "mt-2 text-muted"}>{value ?? np}</dd>
            {year ? <dd className="num mt-1.5 text-xs text-muted">{year}</dd> : null}
          </div>
        ))}
      </dl>

      <Section labelledBy="c-adm">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <div>
            <SectionHead
              id="c-adm"
              size="sub"
              title={d.admissionsTitle}
              body={a.applied && a.admitted ? fmt(d.admissionsBody, { year: admYear, name: c.shortName, applied: fmtInt(a.applied) ?? "", admitted: fmtInt(a.admitted) ?? "" }) : undefined}
            />
            <div className="mt-10">
              <Bars
                max={a.applied ?? 1}
                format={(v) => v.toLocaleString("en-US")}
                rows={[
                  { label: d.funnel.applied, value: a.applied },
                  { label: d.funnel.admitted, value: a.admitted },
                  { label: d.funnel.enrolled, value: a.enrolled },
                ]}
              />
              <dl className="mt-6 grid grid-cols-2 gap-x-8">
                <Fact label={d.key.admitRate} value={fmtPct(a.rate)} np={np} />
                <Fact label={d.yield} value={fmtPct(yieldRate, 0)} np={np} />
              </dl>
            </div>
          </div>
          <div className="space-y-8">
            <div className="rounded-card border border-line bg-card p-6 sm:p-8">
              <h3 className="text-xl font-[650]">{d.scoresTitle}</h3>
              <p className="mt-1 text-sm text-muted">{d.scoresBody}</p>
              {hasScores ? (
                <div className="mt-6 space-y-6">
                  {a.satRw25 !== null && a.satRw75 !== null ? <RangeBar label={d.satRw} lo={a.satRw25} hi={a.satRw75} min={200} max={800} /> : null}
                  {a.satMath25 !== null && a.satMath75 !== null ? <RangeBar label={d.satMath} lo={a.satMath25} hi={a.satMath75} min={200} max={800} /> : null}
                  {a.act25 !== null && a.act75 !== null ? <RangeBar label={d.act} lo={a.act25} hi={a.act75} min={1} max={36} /> : null}
                </div>
              ) : (
                <p className="mt-6 rounded-card bg-paper-2 p-4 text-sm">
                  <strong className="font-medium">{np}.</strong> {d.scoresMissing}
                </p>
              )}
              <p className="num mt-5 text-[0.7rem] text-muted">Fall {admYear}</p>
            </div>
            <div className="border-t border-line pt-5">
              <h3 className="kicker">{d.policyTitle}</h3>
              {policy ? <p className="mt-2">{fmt(policy, { year: admYear })}</p> : null}
              <p className="mt-2 text-sm leading-relaxed text-muted">
                <Tag tone="accent">{dict.site.common.notVerified}</Tag> {d.policyNote}
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="paper-2" labelledBy="c-cost">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <div>
            <SectionHead id="c-cost" size="sub" title={d.costTitle} body={d.costBody} />
            {/* The list is the grid: a public university's two tuitions sit side by side as two groups of the same list.
                (A wrapper around them inside the <dl> is not valid, and a screen reader loses the pairs.) */}
            <dl className="mt-8 grid grid-cols-2 gap-x-8">
              {samePrice ? (
                <Fact wide label={d.tuition} value={fmtUsd(c.cost.tuitionOutOfState)} np={np} />
              ) : (
                <>
                  <Fact label={d.tuitionIn} value={fmtUsd(c.cost.tuitionInState)} np={np} />
                  <Fact label={d.tuitionOut} value={fmtUsd(c.cost.tuitionOutOfState)} np={np} />
                </>
              )}
              <Fact wide label={d.coa} value={fmtUsd(c.cost.costOfAttendance)} note={`${d.coaNote} ${dataLabels.costAcademicYear ?? ""}`} np={np} />
              <Fact wide label={d.net} value={fmtUsd(c.cost.avgNetPrice)} note={`${d.netNote}${c.control === "public" ? ` ${d.netPublicNote}` : ""}`} np={np} />
            </dl>
          </div>
          <div>
            <div className="rounded-card border border-line bg-card p-6 sm:p-8">
              <h3 className="text-xl font-[650]">{d.byIncomeTitle}</h3>
              <p className="mt-1 text-sm text-muted">{d.byIncomeBody}</p>
              <div className="mt-6">{incomeRows.length ? <Bars rows={incomeRows} max={incomeMax} format={(v) => `$${Math.round(v).toLocaleString("en-US")}`} /> : <p className="text-muted">{np}</p>}</div>
              <p className="mt-6 text-sm leading-relaxed text-muted">{d.npcBody}</p>
              {c.netPriceCalculatorUrl ? (
                <a href={c.netPriceCalculatorUrl} target="_blank" rel="noopener noreferrer" className="link-underline mt-2 inline-block py-2 font-semibold">
                  {d.npc}
                </a>
              ) : null}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted">{d.intlNote}</p>
            <dl className="mt-6 grid grid-cols-2 gap-x-8">
              <Fact label={d.pell} value={fmtPct(c.aid.pellRate, 0)} np={np} />
              <Fact label={d.debt} value={fmtUsd(c.aid.medianDebt)} np={np} />
            </dl>
          </div>
        </div>
      </Section>

      <Section labelledBy="c-out">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
          <div>
            <SectionHead id="c-out" size="sub" title={d.outcomesTitle} />
            <dl className="mt-8">
              <Fact label={d.grad} value={fmtPct(c.outcomes.gradRate, 0)} note={d.gradNote} np={np} />
              <Fact label={d.retention} value={fmtPct(c.enrollment.retentionRate, 0)} np={np} />
              <Fact label={d.earnings} value={fmtUsd(c.outcomes.medianEarnings10yr)} note={d.earningsNote} np={np} />
            </dl>
          </div>
          <div>
            <p className="kicker">{d.sizeTitle}</p>
            <dl className="mt-4 grid grid-cols-3 gap-x-4 sm:gap-x-6">
              <Fact label={d.undergrads} value={fmtInt(c.enrollment.undergraduate)} np={np} />
              <Fact label={d.grads} value={fmtInt(c.enrollment.graduate)} np={np} />
              <Fact label={d.ratio} value={c.enrollment.studentFacultyRatio !== null ? fmt(d.ratioValue, { n: c.enrollment.studentFacultyRatio }) : null} np={np} />
            </dl>
            {c.fieldsOfStudy.length ? (
              <div className="mt-8">
                <h3 className="text-xl font-[650]">{d.fieldsTitle}</h3>
                <p className="mt-1 text-sm text-muted">{d.fieldsBody}</p>
                <div className="mt-5">
                  <Bars rows={c.fieldsOfStudy.map((f) => ({ label: f.label, value: f.share }))} max={Math.max(...c.fieldsOfStudy.map((f) => f.share))} format={(v) => `${(v * 100).toFixed(0)}%`} />
                </div>
              </div>
            ) : null}
          </div>
        </div>
        <div className="mt-16 border-t border-line pt-6">
          <h2 className="kicker">{d.sourcesTitle}</h2>
          <p className="mt-3 max-w-[72ch] text-sm leading-relaxed text-muted">
            {fmt(d.sourcesBody, { admYear, costYear: dataLabels.costAcademicYear ?? "", retrieved: dataLabels.retrieved })} IPEDS ID {c.unitid}.{" "}
            <a href={`https://collegescorecard.ed.gov/school/?${c.unitid}`} target="_blank" rel="noopener noreferrer" className="link-underline text-ink">
              College Scorecard
            </a>{" "}
            ·{" "}
            <Link href={href(locale, "/data-methodology")} className="link-underline text-ink">
              {d.methodology}
            </Link>
          </p>
          <p className="mt-3 max-w-[72ch] text-xs leading-relaxed text-muted">{dict.site.common.independent}</p>
        </div>
      </Section>
      {/* "Is this college on your list?" is asked over that college, not over another one. */}
      <FinalCta locale={locale} dict={dict} title={fmt(d.ctaTitle, { name: c.shortName })} body={d.ctaBody} photo={c.slug} />
    </>
  );
}
