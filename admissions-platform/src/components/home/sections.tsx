import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import { href, type Locale } from "@/i18n/config";
import { Arrow, ButtonLink, Check, Eyebrow, Section, SectionHead, Tag, fmt } from "@/components/ui/primitives";
import { FaqJsonLd, FaqList } from "@/components/ui/Faq";
import { FounderPortrait } from "@/components/site/FounderPortrait";
import { founders } from "@/data/founders";
import { collegeBySlug, colleges, dataLabels, fmtInt, fmtPct, fmtUsd, satTotalRange } from "@/lib/colleges";
import { formatPrice, packageBySlug } from "@/data/pricing";
import { Journey } from "./Journey";

type P = { locale: Locale; dict: Dictionary };

export function FoundersSection({ locale, dict }: P) {
  const t = dict.home.founders;
  const people = dict.founders.people;
  return (
    <Section labelledBy="home-founders">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <SectionHead id="home-founders" eyebrow={t.eyebrow} title={t.title} body={t.body} />
        <ButtonLink href={href(locale, "/founders")} variant="ghost" arrow className="reveal">
          {t.cta}
        </ButtonLink>
      </div>
      <ul className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {founders.map((f, i) => {
          const p = people[f.slug];
          return (
            <li key={f.slug} className="reveal" style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
              <Link href={href(locale, `/founders/${f.slug}`)} className="group block">
                <FounderPortrait founder={f} pendingLabel={t.photoPending} />
                <div className="mt-5 flex items-baseline justify-between gap-4">
                  <h3 className="display text-4xl">{f.name}</h3>
                  <span className="num shrink-0 text-sm text-ember-700">
                    {f.score.label} {f.score.value}
                  </span>
                </div>
                <p className="eyebrow mt-2 text-muted">{p.origin} → Cornell</p>
                <p className="mt-4 leading-relaxed text-ink/85">{p.headline}</p>
                <p className="mt-4 text-sm text-muted">
                  <span className="font-medium text-ink/80">{t.admittedTo}:</span> {f.admitted.join(" · ")}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-ember-700">
                  {fmt(dict.founders.page.profileCta, { name: f.firstName })}
                  <Arrow className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function ProblemSection({ dict }: P) {
  const t = dict.home.problem;
  const cornell = collegeBySlug("cornell");
  const values = {
    rate: fmtPct(cornell?.admissions.rate ?? null) ?? "—",
    applied: fmtInt(cornell?.admissions.applied ?? null) ?? "—",
    year: String(dataLabels.admissionsYear ?? ""),
  };
  return (
    <Section tone="paper-2" labelledBy="home-problem">
      <SectionHead id="home-problem" eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <div className="mt-14 grid gap-10 lg:grid-cols-3 lg:gap-8">
        {t.points.map((pt, i) => (
          <article key={pt.title} className="reveal border-t border-ink/20 pt-6" style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
            <p className="display text-7xl text-ember-700">{fmt(pt.stat, values)}</p>
            <p className="mt-2 max-w-[28ch] text-sm text-muted">{fmt(pt.statLabel, values)}</p>
            <h3 className="mt-8 text-xl font-semibold">{pt.title}</h3>
            <p className="mt-3 leading-relaxed text-muted">{pt.body}</p>
          </article>
        ))}
      </div>
      <p className="mt-10 text-xs text-muted">{t.sourceNote}</p>
    </Section>
  );
}

export function SolutionSection({ dict }: P) {
  const t = dict.home.solution;
  return (
    <Section tone="night" labelledBy="home-solution">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <SectionHead id="home-solution" dark eyebrow={t.eyebrow} title={t.title} body={t.body} />
        <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
          {t.pillars.map((p, i) => (
            <div key={p.title} className="reveal border-t border-white/20 pt-5" style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}>
              <dt className="display text-3xl">
                <span className="num mr-3 align-middle text-xs text-ember">{String(i + 1).padStart(2, "0")}</span>
                {p.title}
              </dt>
              <dd className="mt-3 leading-relaxed text-mist">{p.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}

export function ServicesSection({ locale, dict }: P) {
  const t = dict.home.services;
  return (
    <Section labelledBy="home-services">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <SectionHead id="home-services" eyebrow={t.eyebrow} title={t.title} />
        <ButtonLink href={href(locale, "/services")} variant="ghost" arrow className="reveal">
          {t.cta}
        </ButtonLink>
      </div>
      <ul className="reveal mt-12 grid border-t border-ink/15 md:grid-cols-2 md:gap-x-14">
        {t.items.map((s, i) => (
          <li key={s.slug} className="border-b border-ink/15">
            <Link href={href(locale, `/services/${s.slug}`)} className="group flex items-start gap-5 py-6 transition-colors hover:bg-ink/[0.03] sm:px-2">
              <span className="num mt-2 text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex-1">
                <span className="display block text-[1.75rem] leading-tight sm:text-3xl">{s.name}</span>
                <span className="mt-1.5 block text-muted">{s.body}</span>
              </span>
              <Arrow className="mt-3 text-ink/40 transition-all group-hover:translate-x-1 group-hover:text-ember-700" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function JourneySection({ locale, dict }: P) {
  const t = dict.home.journey;
  return (
    <Section tone="paper-2" labelledBy="home-journey">
      <SectionHead id="home-journey" eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <Journey stages={t.stages} oursLabel={t.oursLabel} cta={t.cta} ctaHref={href(locale, "/tools/timeline")} />
    </Section>
  );
}

export function DifferentSection({ dict }: P) {
  const t = dict.home.different;
  return (
    <Section labelledBy="home-different">
      <SectionHead id="home-different" eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <div className="reveal mt-12 overflow-hidden rounded-2xl border border-line bg-card">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{t.title}</caption>
          <thead className="hidden md:table-header-group">
            <tr className="border-b border-line">
              <th scope="col" className="w-[22%] px-6 py-4">
                <span className="sr-only">Topic</span>
              </th>
              <th scope="col" className="eyebrow w-[39%] px-6 py-4 font-normal text-muted">
                {t.colA}
              </th>
              <th scope="col" className="eyebrow w-[39%] bg-night px-6 py-4 font-normal text-ember">
                {t.colB}
              </th>
            </tr>
          </thead>
          <tbody>
            {t.rows.map((r) => (
              <tr key={r.topic} className="block border-b border-line last:border-0 md:table-row">
                <th scope="row" className="block px-6 pb-1 pt-5 align-top text-base font-semibold md:table-cell md:py-5">
                  {r.topic}
                </th>
                <td className="block px-6 py-2 align-top leading-relaxed text-muted md:table-cell md:py-5">
                  <span className="eyebrow mb-1 block text-muted/80 md:hidden">{t.colA}</span>
                  {r.a}
                </td>
                <td className="on-dark block bg-night px-6 py-4 align-top leading-relaxed text-paper md:table-cell md:py-5">
                  <span className="eyebrow mb-1 block text-ember md:hidden">{t.colB}</span>
                  {r.b}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-5 max-w-3xl text-xs leading-relaxed text-muted">{t.footnote}</p>
    </Section>
  );
}

const PREVIEW_SLUGS = ["cornell", "harvard", "mit", "michigan", "ucla", "georgia-tech"];

export function ExplorerSection({ locale, dict }: P) {
  const t = dict.home.explorer;
  const rows = PREVIEW_SLUGS.map((s) => collegeBySlug(s)).filter((c) => c !== undefined);
  const maxRate = Math.max(...rows.map((c) => c.admissions.rate ?? 0));
  const np = dict.site.common.notPublished;
  return (
    <Section tone="night" labelledBy="home-explorer">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
        <div className="min-w-0">
          <SectionHead id="home-explorer" dark eyebrow={t.eyebrow} title={t.title} body={fmt(t.body, { count: colleges.length })} />
          <div className="reveal mt-9 flex flex-wrap gap-3">
            <ButtonLink href={href(locale, "/colleges")} arrow>
              {t.cta}
            </ButtonLink>
            <ButtonLink href={href(locale, "/colleges/compare")} variant="ghost-dark">
              {t.compareCta}
            </ButtonLink>
          </div>
        </div>
        <div className="reveal min-w-0">
          <div className="relative overflow-x-auto rounded-2xl border border-white/12 bg-night-2">
            <table className="w-full min-w-[34rem] text-left text-[0.95rem]">
              <caption className="sr-only">{t.title}</caption>
              <thead>
                <tr className="eyebrow border-b border-white/12 text-mist/80">
                  <th scope="col" className="px-5 py-4 font-normal">{t.colCollege}</th>
                  <th scope="col" className="px-5 py-4 font-normal">{t.colRate}</th>
                  <th scope="col" className="px-5 py-4 font-normal">{t.colSat}</th>
                  <th scope="col" className="px-5 py-4 text-right font-normal">{t.colCost}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => {
                  const sat = satTotalRange(c);
                  const rate = c.admissions.rate;
                  return (
                    <tr key={c.slug} className="border-b border-white/8 last:border-0 hover:bg-white/[0.03]">
                      <th scope="row" className="px-5 py-4 font-medium">
                        <Link href={href(locale, `/colleges/${c.slug}`)} className="link-underline">
                          {c.shortName}
                        </Link>
                        <span className="block text-xs font-normal text-mist/80">
                          {c.city}, {c.state}
                        </span>
                      </th>
                      <td className="px-5 py-4">
                        <span className="num">{fmtPct(rate) ?? np}</span>
                        {rate !== null ? (
                          <span aria-hidden="true" className="mt-1.5 block h-1 w-24 rounded-full bg-white/10">
                            <span className="block h-1 rounded-full bg-ember" style={{ width: `${Math.max(4, (rate / maxRate) * 100)}%` }} />
                          </span>
                        ) : null}
                      </td>
                      <td className="num px-5 py-4 text-paper/90">{sat ? `${sat.lo}–${sat.hi}` : <span className="font-sans text-mist/80">{np}</span>}</td>
                      <td className="num px-5 py-4 text-right text-paper/90">{fmtUsd(c.cost.costOfAttendance) ?? np}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-mist/80">{fmt(t.note, { admYear: dataLabels.admissionsYear ?? "", costYear: dataLabels.costAcademicYear ?? "" })}</p>
        </div>
      </div>
    </Section>
  );
}

const PRICE_PREVIEW = ["single-session", "test-prep-12", "senior-year"];

export function PricingSection({ locale, dict }: P) {
  const t = dict.home.pricing;
  const pt = dict.pricing;
  return (
    <Section labelledBy="home-pricing">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <SectionHead id="home-pricing" eyebrow={t.eyebrow} title={t.title} body={t.body} />
        <ButtonLink href={href(locale, "/pricing")} variant="ghost" arrow className="reveal">
          {t.cta}
        </ButtonLink>
      </div>
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {PRICE_PREVIEW.map((slug, i) => {
          const pkg = packageBySlug(slug);
          const item = pt.items[slug as keyof typeof pt.items];
          if (!pkg || !item) return null;
          const featured = slug === "senior-year";
          return (
            <article
              key={slug}
              className={`reveal flex flex-col rounded-2xl border p-7 sm:p-8 ${featured ? "on-dark border-night bg-night text-paper" : "border-line bg-card"}`}
              style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
            >
              <h3 className="text-lg font-semibold">{item.name}</h3>
              <p className={`mt-1 ${featured ? "text-mist" : "text-muted"}`}>{item.tagline}</p>
              <p className="display mt-8 text-6xl">{formatPrice(pkg.priceCents)}</p>
              <p className={`num mt-2 text-xs ${featured ? "text-mist" : "text-muted"}`}>
                {pkg.sessions === 1 ? pt.labels.session : fmt(pt.labels.sessions, { n: pkg.sessions })} · {fmt(pt.labels.minutes, { n: pkg.minutesPerSession })}
              </p>
              <ul className="mt-7 space-y-3 text-[0.95rem]">
                {item.includes.slice(0, 4).map((line) => (
                  <li key={line} className="flex gap-3">
                    <Check className={`mt-1 ${featured ? "text-ember" : "text-ember-700"}`} />
                    <span className={featured ? "text-paper/90" : "text-ink/85"}>{line}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <ButtonLink href={href(locale, "/pricing")} variant={featured ? "light" : "ghost"} className="w-full">
                  {pt.labels.details}
                </ButtonLink>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-muted">{t.proposedNote}</p>
    </Section>
  );
}

export function ParentsSection({ locale, dict }: P) {
  const t = dict.home.parents;
  const r = t.report;
  return (
    <Section tone="paper-2" labelledBy="home-parents">
      <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div>
          <SectionHead id="home-parents" eyebrow={t.eyebrow} title={t.title} body={t.body} />
          <ul className="mt-10 space-y-6">
            {t.points.map((p) => (
              <li key={p.title} className="reveal flex gap-4">
                <span className="mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-ember-600 text-white">
                  <Check className="size-3.5" />
                </span>
                <div>
                  <h3 className="font-semibold">{p.title}</h3>
                  <p className="mt-1 leading-relaxed text-muted">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <ButtonLink href={href(locale, "/parents")} variant="dark" arrow className="reveal mt-10">
            {t.cta}
          </ButtonLink>
        </div>

        {/* Demonstration deliverable — invented content, clearly labelled. */}
        <figure className="reveal self-start">
          <div className="rounded-2xl border border-line bg-card p-6 shadow-[0_30px_80px_-40px_rgba(20,22,27,0.35)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Tag tone="ember">{dict.site.common.demoLabel}</Tag>
              <span className="num text-xs text-muted">{r.period}</span>
            </div>
            <h3 className="display mt-5 text-3xl">{t.reportTitle}</h3>
            <p className="mt-1 text-sm text-muted">{r.student}</p>
            <dl className="mt-6 grid grid-cols-3 gap-3">
              {r.rows.map((row) => (
                <div key={row.k} className="rounded-xl bg-paper-2 p-3 sm:p-4">
                  <dt className="text-xs text-muted">{row.k}</dt>
                  <dd className="num mt-1 text-lg font-medium sm:text-xl">{row.v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div>
                <h4 className="eyebrow text-muted">{r.doneTitle}</h4>
                <ul className="mt-3 space-y-2 text-sm">
                  {r.done.map((d) => (
                    <li key={d} className="flex gap-2">
                      <Check className="mt-0.5 text-leaf" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="eyebrow text-muted">{r.nextTitle}</h4>
                <ul className="mt-3 space-y-2 text-sm">
                  {r.next.map((d) => (
                    <li key={d} className="flex gap-2">
                      <Arrow className="mt-0.5 text-ember-700" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-6 border-t border-line pt-5">
              <h4 className="eyebrow text-muted">{r.noteTitle}</h4>
              <p className="mt-2 text-sm leading-relaxed">{r.note}</p>
            </div>
          </div>
          <figcaption className="mt-3 text-xs text-muted">{t.reportDemo}</figcaption>
        </figure>
      </div>
    </Section>
  );
}

export function ProofSection({ locale, dict }: P) {
  const t = dict.home.proof;
  return (
    <Section labelledBy="home-proof">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div>
          <SectionHead id="home-proof" eyebrow={t.eyebrow} title={t.title} body={t.body} />
          <ButtonLink href={href(locale, "/methodology")} variant="ghost" arrow className="reveal mt-9">
            {t.cta}
          </ButtonLink>
        </div>
        <ol className="grid gap-x-10 sm:grid-cols-2">
          {t.items.map((it, i) => (
            <li key={it.title} className="reveal border-t border-ink/15 py-6" style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}>
              <span className="num text-xs text-ember-700">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="display mt-2 text-3xl">{it.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{it.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

export function FaqSection({ locale, dict }: P) {
  const t = dict.home.faq;
  return (
    <Section tone="paper-2" labelledBy="home-faq">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.6fr] lg:gap-20">
        <div>
          <SectionHead id="home-faq" eyebrow={t.eyebrow} title={t.title} />
          <ButtonLink href={href(locale, "/faq")} variant="ghost" arrow className="reveal mt-8">
            {t.cta}
          </ButtonLink>
        </div>
        <div className="reveal">
          <FaqList items={t.items} />
        </div>
      </div>
      <FaqJsonLd items={t.items} />
    </Section>
  );
}

export function FinalCta({ locale, dict, title, body }: P & { title?: string; body?: string }) {
  const t = dict.home.final;
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night text-paper">
      <div aria-hidden="true" className="absolute left-1/2 top-full -z-10 size-[70rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-ember/20 blur-[120px]" />
      <div className="container-x py-24 text-center sm:py-32">
        <Eyebrow className="text-ember">{dict.site.nav.book}</Eyebrow>
        <h2 className="display mx-auto mt-5 max-w-3xl text-5xl sm:text-7xl">{title ?? t.title}</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-mist">{body ?? t.body}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink href={href(locale, "/book")} size="lg" arrow>
            {t.primary}
          </ButtonLink>
          <ButtonLink href={href(locale, "/tools/readiness")} size="lg" variant="ghost-dark">
            {t.secondary}
          </ButtonLink>
        </div>
        <p className="mx-auto mt-10 max-w-xl text-xs leading-relaxed text-mist/70">{dict.site.common.noGuarantee}</p>
      </div>
      <div aria-hidden="true" className="h-px w-full bg-white/10" />
    </section>
  );
}
