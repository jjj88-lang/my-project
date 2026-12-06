import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import { href, type Locale } from "@/i18n/config";
import { Arrow, ButtonLink, Check, Eyebrow, Section, SectionHead, Tag, fmt } from "@/components/ui/primitives";
import { FaqJsonLd, FaqList } from "@/components/ui/Faq";
import { ContactLines } from "@/components/site/ContactMenu";
import { FounderPortrait } from "@/components/site/FounderPortrait";
import { serviceMeta } from "@/content/en/services";
import { founderBySlug, founders } from "@/data/founders";
import { REGION_BY_STATE, collegeBySlug, colleges, dataLabels, fmtInt, fmtPct, fmtUsd, satTotalRange } from "@/lib/colleges";
import { photoBySlug, photoFor, type CampusPhoto } from "@/lib/photos";
import { formatPrice, packageBySlug } from "@/data/pricing";
import usMap from "@/data/us-map.generated.json";
import { CollegeMap, type MapCollege } from "./CollegeMap";
import { CostExplorer } from "./CostExplorer";
import { FirstSessionPicker } from "./FirstSessionPicker";
import { Journey } from "./Journey";
import { ServiceTabs } from "./ServiceTabs";
import { Island } from "@/components/site/Island";

type P = { locale: Locale; dict: Dictionary };

const delay = (ms: number) => ({ ["--reveal-delay" as string]: `${ms}ms` });

/** A campus photograph in a rounded tile, with the place named on it. */
function PhotoTile({ photo, dict, className = "", sizes }: { photo: CampusPhoto; dict: Dictionary; className?: string; sizes: string }) {
  const college = collegeBySlug(photo.college);
  const caption = fmt(dict.home.why.photoCaption, { subject: photo.subject, college: college?.name ?? "" });
  return (
    <figure className={`group relative overflow-hidden rounded-[1.75rem] bg-sage ${className}`}>
      <Image src={photo.file} alt={caption} fill sizes={sizes} className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]" style={{ objectPosition: photo.focus }} />
      <figcaption className="absolute bottom-3 left-3 right-3 flex">
        <span className="rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm">{caption}</span>
      </figcaption>
    </figure>
  );
}

/** The founders' own admissions results, as a slow ticker. Text only: we do not use university logos. */
export function AdmitsStrip({ dict }: P) {
  const t = dict.home.admits;
  const names = [...new Set(founders.flatMap((f) => f.admitted))];
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className={`flex shrink-0 items-center ${hidden ? "motion-reduce:hidden" : "motion-reduce:flex-wrap motion-reduce:gap-y-3"}`}>
      {names.map((n) => (
        <li key={n} className="flex items-center whitespace-nowrap">
          <span className="display px-6 text-2xl text-ink/80 sm:px-8 sm:text-3xl">{n}</span>
          <span aria-hidden="true" className="h-5 w-2 rounded-[2px] bg-sun" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label={t.label} className="border-y border-line bg-paper-2 py-8">
      <div className="container-x">
        <p className="text-sm font-semibold text-pine-700">{t.label}</p>
      </div>
      <div className="marquee mt-4 overflow-hidden">
        <div className="marquee-track flex w-max motion-reduce:w-auto">
          {row(false)}
          {row(true)}
        </div>
      </div>
      <div className="container-x">
        <p className="mt-4 text-xs text-muted">{t.note}</p>
      </div>
    </section>
  );
}

export function WhySection({ locale, dict }: P) {
  const t = dict.home.why;
  const cornell = collegeBySlug("cornell");
  const values = {
    rate: fmtPct(cornell?.admissions.rate ?? null) ?? "—",
    applied: fmtInt(cornell?.admissions.applied ?? null) ?? "—",
    year: String(dataLabels.admissionsYear ?? ""),
  };
  const photo = photoBySlug("cornell-2") ?? photoFor("cornell");
  const tile = "reveal rounded-[1.75rem] p-6 sm:p-7";
  return (
    <Section labelledBy="home-why">
      <SectionHead id="home-why" eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <div className="mt-12 grid gap-4 lg:grid-cols-12">
        {photo ? <PhotoTile photo={photo} dict={dict} sizes="(min-width: 1024px) 480px, 100vw" className="reveal min-h-[18rem] lg:col-span-5 lg:row-span-2" /> : null}

        <article className={`${tile} on-dark flex flex-col justify-between bg-forest text-white lg:col-span-4`} style={delay(60)}>
          <p className="display text-5xl text-sun sm:text-6xl">{t.cycle.stat}</p>
          <div className="mt-8">
            <h3 className="text-lg font-semibold">{t.cycle.title}</h3>
            <p className="mt-1.5 leading-relaxed text-mist">{t.cycle.body}</p>
          </div>
        </article>

        <article className={`${tile} flex flex-col justify-between bg-sun text-ink lg:col-span-3`} style={delay(120)}>
          <p className="display text-6xl sm:text-7xl">{t.first.stat}</p>
          <div className="mt-8">
            <h3 className="text-lg font-semibold">{t.first.title}</h3>
            <p className="mt-1.5 leading-relaxed text-ink/80">{t.first.body}</p>
            <Link href={href(locale, "/book")} className="mt-4 inline-flex items-center gap-1.5 font-semibold underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
              {t.first.cta}
              <Arrow />
            </Link>
          </div>
        </article>

        <article className={`${tile} bg-sage lg:col-span-4`} style={delay(180)}>
          <p className="display text-5xl text-pine-700 sm:text-6xl">{fmt(t.rate.stat, values)}</p>
          <p className="mt-4 leading-relaxed text-ink/85">{fmt(t.rate.body, values)}</p>
          <p className="mt-3 text-xs text-muted">{t.rate.source}</p>
        </article>

        <article className={`${tile} border border-line bg-white lg:col-span-3`} style={delay(240)}>
          <p className="flex items-baseline gap-2">
            <span className="display text-5xl text-pine-700 sm:text-6xl">{t.languages.stat}</span>
            <span className="text-lg font-semibold">{t.languages.title}</span>
          </p>
          <p className="mt-4 leading-relaxed text-muted">{t.languages.body}</p>
        </article>

        {[t.personal, t.accountable].map((it, i) => (
          <article key={it.title} className={`${tile} border border-line bg-white lg:col-span-4`} style={delay(i * 60)}>
            <span className="inline-flex size-10 items-center justify-center rounded-full bg-pine-50 text-pine-700">
              <Check className="size-5" />
            </span>
            <h3 className="mt-5 text-xl font-semibold">{it.title}</h3>
            <p className="mt-2 leading-relaxed text-muted">{it.body}</p>
          </article>
        ))}
        <article className={`${tile} border border-line bg-white lg:col-span-4`} style={delay(120)}>
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-pine-50 text-pine-700">
            <Check className="size-5" />
          </span>
          <h3 className="mt-5 text-xl font-semibold">{t.accessible.title}</h3>
          <p className="mt-2 leading-relaxed text-muted">{t.accessible.body}</p>
          <Link href={href(locale, "/pricing")} className="mt-4 inline-flex items-center gap-1.5 font-semibold text-pine-700 hover:text-pine-600">
            {t.accessible.cta}
            <Arrow />
          </Link>
        </article>
      </div>
    </Section>
  );
}

export function FirstSessionSection({ locale, dict }: P) {
  const t = dict.home.firstSession;
  return (
    <Section tone="sage" labelledBy="home-first" id="first-session">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div>
          <SectionHead id="home-first" eyebrow={t.eyebrow} title={t.title} body={t.body} />
          <div className="reveal mt-8 rounded-3xl border border-pine-600/15 bg-white/70 p-5">
            <p className="font-semibold">{t.aside}</p>
            <ul className="mt-3 divide-y divide-pine-600/10">
              {founders.map((f) => (
                <li key={f.slug} className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1 py-2.5">
                  <p className="w-14 text-sm font-semibold">{f.firstName}</p>
                  <ContactLines person={{ name: f.name, ...f.contact }} callLabel={dict.site.contact.call} emailLabel={dict.site.contact.email} className="!flex-row flex-wrap !gap-x-5 !text-sm" />
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-5 text-sm text-muted">{t.fine}</p>
        </div>
        <div className="reveal">
          <Island name="FirstSessionPicker" component={FirstSessionPicker} props={{ options: t.options, chooseLabel: t.chooseLabel, cta: t.cta, bookHref: href(locale, "/book") }} />
        </div>
      </div>
    </Section>
  );
}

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
      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {founders.map((f, i) => {
          const p = people[f.slug];
          return (
            <li key={f.slug} className="reveal" style={delay(i * 90)}>
              <article className="card-x lift flex h-full flex-col overflow-hidden">
                <Link href={href(locale, `/founders/${f.slug}`)} className="group block">
                  <div className="relative">
                    <FounderPortrait founder={f} pendingLabel={t.photoPending} className="!rounded-none" />
                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold shadow-sm">
                      {f.score.label} {f.score.value}
                    </span>
                  </div>
                  <div className="px-6 pt-6">
                    <h3 className="display text-3xl">{f.name}</h3>
                    <p className="mt-1.5 text-sm font-semibold text-pine-700">{p.origin} → Cornell</p>
                    <p className="mt-3 leading-relaxed text-ink/85">{p.headline}</p>
                    <p className="mt-4 text-sm text-muted">
                      <span className="font-semibold text-ink/80">{t.admittedTo}:</span> {f.admitted.join(" · ")}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-pine-700">
                      {fmt(dict.founders.page.profileCta, { name: f.firstName })}
                      <Arrow className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
                <div className="mt-auto px-6 pb-6 pt-5">
                  <ContactLines person={{ name: f.name, ...f.contact }} callLabel={dict.site.contact.call} emailLabel={dict.site.contact.email} className="border-t border-line pt-4 !text-sm" />
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function ServicesSection({ locale, dict }: P) {
  const t = dict.home.services;
  const items = t.items.flatMap((s) => {
    const detail = dict.services.items[s.slug as keyof typeof dict.services.items];
    const meta = serviceMeta[s.slug];
    if (!detail || !meta) return [];
    return [
      {
        slug: s.slug,
        name: s.name,
        body: s.body,
        tagline: detail.summary,
        includes: detail.includes,
        mentors: meta.mentors.flatMap((slug) => {
          const f = founderBySlug(slug);
          return f ? [{ name: f.firstName, initials: f.initials, photo: f.photo, position: f.photoPosition }] : [];
        }),
        href: href(locale, `/services/${s.slug}`),
      },
    ];
  });
  return (
    <Section labelledBy="home-services">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <SectionHead id="home-services" eyebrow={t.eyebrow} title={t.title} />
        <ButtonLink href={href(locale, "/services")} variant="ghost" arrow className="reveal">
          {t.cta}
        </ButtonLink>
      </div>
      <Island
        name="ServiceTabs"
        component={ServiceTabs}
        props={{ items, labels: { tabs: t.tabsLabel, includes: t.includes, mentors: t.mentors, details: t.details, book: dict.site.nav.bookShort }, bookHref: href(locale, "/book") }}
      />
    </Section>
  );
}

export function JourneySection({ locale, dict }: P) {
  const t = dict.home.journey;
  return (
    <Section tone="paper-2" labelledBy="home-journey">
      <SectionHead id="home-journey" eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <Island name="Journey" component={Journey} props={{ stages: t.stages, oursLabel: t.oursLabel, cta: t.cta, ctaHref: href(locale, "/tools/timeline") }} />
    </Section>
  );
}

export function MapSection({ locale, dict }: P) {
  const t = dict.home.map;
  const cols = dict.colleges.explorer.cols;
  const tags = dict.colleges.detail.tags;
  const np = dict.site.common.notPublished;
  const points = usMap.points as unknown as Record<string, [number, number]>;
  const list: MapCollege[] = colleges.flatMap((c) => {
    const xy = points[c.slug];
    if (!xy) return [];
    const sat = satTotalRange(c);
    const photo = photoFor(c.slug);
    return [
      {
        slug: c.slug,
        name: c.name,
        shortName: c.shortName,
        place: `${c.city}, ${c.state}`,
        state: c.state,
        region: REGION_BY_STATE[c.state] ?? null,
        x: xy[0],
        y: xy[1],
        ivy: c.groups.includes("ivy"),
        control: c.control,
        kind: c.kind,
        tags: [...(c.groups.includes("ivy") ? [tags.ivy] : []), tags[c.control], ...(c.kind === "liberal-arts" ? [tags["liberal-arts"]] : [])],
        stats: [
          { label: cols.admitRate, value: fmtPct(c.admissions.rate) ?? np },
          { label: cols.sat, value: sat ? `${sat.lo}–${sat.hi}` : np },
          { label: cols.cost, value: fmtUsd(c.cost.costOfAttendance) ?? np },
          { label: cols.net, value: fmtUsd(c.cost.avgNetPrice) ?? np },
        ],
        href: href(locale, `/colleges/${c.slug}`),
        photo: photo
          ? {
              src: photo.file,
              alt: fmt(dict.home.why.photoCaption, { subject: photo.subject, college: c.name }),
              focus: photo.focus,
              credit: fmt(dict.home.hero.credit, { author: photo.author, license: photo.license }),
            }
          : null,
      },
    ];
  });
  const f = dict.colleges.explorer.filters;
  return (
    <Section labelledBy="home-map">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <SectionHead id="home-map" eyebrow={t.eyebrow} title={fmt(t.title, { count: colleges.length })} body={t.body} />
        <div className="reveal flex flex-wrap gap-3">
          <ButtonLink href={href(locale, "/colleges")} arrow>
            {t.cta}
          </ButtonLink>
          <ButtonLink href={href(locale, "/colleges/compare")} variant="ghost">
            {t.compareCta}
          </ButtonLink>
        </div>
      </div>
      <Island
        name="CollegeMap"
        component={CollegeMap}
        props={{
          colleges: list,
          labels: {
            map: fmt(t.mapLabel, { count: colleges.length }),
            region: t.regionLabel,
            regions: t.regions,
            filter: dict.colleges.explorer.filterLabel,
            filters: { all: f.all, ivy: f.ivy, public: f.public, private: f.private, "liberal-arts": f["liberal-arts"] },
            list: t.listLabel,
            profile: t.profile,
          },
        }}
      >
        <path d={usMap.nation} fill="#e9f0e6" />
        <path d={usMap.borders} fill="none" stroke="#ffffff" strokeWidth="1.2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </Island>
      <p className="mt-4 text-xs leading-relaxed text-muted">{fmt(t.note, { admYear: dataLabels.admissionsYear ?? "", costYear: dataLabels.costAcademicYear ?? "" })}</p>
    </Section>
  );
}

export function CostSection({ locale, dict }: P) {
  const t = dict.home.cost;
  const income = dict.colleges.detail.income;
  const rows = colleges.map((c) => ({
    slug: c.slug,
    name: c.shortName,
    href: href(locale, `/colleges/${c.slug}`),
    sticker: c.cost.costOfAttendance,
    byIncome: c.cost.netPriceByIncome ?? {},
  }));
  return (
    <Section tone="paper-2" labelledBy="home-cost">
      <SectionHead id="home-cost" eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <Island
        name="CostExplorer"
        component={CostExplorer}
        props={{
          rows,
          brackets: Object.entries(income).map(([key, label]) => ({ key, label })),
          labels: { income: t.incomeLabel, net: t.net, sticker: t.sticker, showAll: t.showAll, showFewer: t.showFewer, none: dict.site.common.notPublished },
        }}
      />
      <p className="mt-4 max-w-4xl text-xs leading-relaxed text-muted">{fmt(t.note, { costYear: dataLabels.costAcademicYear ?? "" })}</p>
    </Section>
  );
}

export function DifferentSection({ dict }: P) {
  const t = dict.home.different;
  return (
    <Section labelledBy="home-different">
      <SectionHead id="home-different" eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <div className="reveal mt-12 overflow-hidden rounded-[1.75rem] border border-line bg-white">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{t.title}</caption>
          <thead className="hidden md:table-header-group">
            <tr className="border-b border-line">
              <th scope="col" className="w-[22%] px-6 py-4">
                <span className="sr-only">Topic</span>
              </th>
              <th scope="col" className="w-[39%] px-6 py-4 text-sm font-semibold text-muted">
                {t.colA}
              </th>
              <th scope="col" className="w-[39%] bg-pine-50 px-6 py-4 text-sm font-semibold text-pine-700">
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
                  <span className="eyebrow mb-1 block text-muted md:hidden">{t.colA}</span>
                  {r.a}
                </td>
                <td className="block bg-pine-50 px-6 py-4 align-top leading-relaxed text-ink md:table-cell md:py-5">
                  <span className="eyebrow mb-1 block text-pine-700 md:hidden">{t.colB}</span>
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

const PRICE_PREVIEW = ["single-session", "test-prep-12", "senior-year"];

export function PricingSection({ locale, dict }: P) {
  const t = dict.home.pricing;
  const pt = dict.pricing;
  return (
    <Section tone="paper-2" labelledBy="home-pricing">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <SectionHead id="home-pricing" eyebrow={t.eyebrow} title={t.title} body={t.body} />
        <ButtonLink href={href(locale, "/pricing")} variant="ghost" arrow className="reveal">
          {t.cta}
        </ButtonLink>
      </div>
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {PRICE_PREVIEW.map((slug, i) => {
          const pkg = packageBySlug(slug);
          const item = pt.items[slug as keyof typeof pt.items];
          if (!pkg || !item) return null;
          const featured = slug === "senior-year";
          return (
            <article
              key={slug}
              className={`reveal lift flex flex-col rounded-[1.75rem] border p-7 sm:p-8 ${featured ? "on-dark border-forest bg-forest text-white" : "border-line bg-white"}`}
              style={delay(i * 90)}
            >
              <h3 className="text-lg font-semibold">{item.name}</h3>
              <p className={`mt-1 ${featured ? "text-mist" : "text-muted"}`}>{item.tagline}</p>
              <p className={`display mt-8 text-6xl ${featured ? "text-sun" : ""}`}>{formatPrice(pkg.priceCents)}</p>
              <p className={`num mt-2 text-sm ${featured ? "text-mist" : "text-muted"}`}>
                {pkg.sessions === 1 ? pt.labels.session : fmt(pt.labels.sessions, { n: pkg.sessions })} · {fmt(pt.labels.minutes, { n: pkg.minutesPerSession })}
              </p>
              <ul className="mt-7 space-y-3 text-[0.95rem]">
                {item.includes.slice(0, 4).map((line) => (
                  <li key={line} className="flex gap-3">
                    <Check className={`mt-1 ${featured ? "text-sun" : "text-pine-600"}`} />
                    <span className={featured ? "text-white/90" : "text-ink/85"}>{line}</span>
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
    <Section labelledBy="home-parents">
      <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div>
          <SectionHead id="home-parents" eyebrow={t.eyebrow} title={t.title} body={t.body} />
          <ul className="mt-10 space-y-6">
            {t.points.map((p) => (
              <li key={p.title} className="reveal flex gap-4">
                <span className="mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-pine-600 text-white">
                  <Check className="size-3.5" />
                </span>
                <div>
                  <h3 className="font-semibold">{p.title}</h3>
                  <p className="mt-1 leading-relaxed text-muted">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <ButtonLink href={href(locale, "/parents")} variant="primary" arrow className="reveal mt-10">
            {t.cta}
          </ButtonLink>
        </div>

        {/* Demonstration deliverable — invented content, clearly labelled. */}
        <figure className="reveal self-start lg:sticky lg:top-28">
          <div className="rounded-[1.75rem] border border-line bg-white p-6 shadow-[var(--shadow-lift)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Tag tone="accent">{dict.site.common.demoLabel}</Tag>
              <span className="num text-xs text-muted">{r.period}</span>
            </div>
            <h3 className="display mt-5 text-2xl sm:text-3xl">{t.reportTitle}</h3>
            <p className="mt-1 text-sm text-muted">{r.student}</p>
            <dl className="mt-6 grid grid-cols-3 gap-3">
              {r.rows.map((row) => (
                <div key={row.k} className="rounded-2xl bg-paper-2 p-3 sm:p-4">
                  <dt className="text-xs text-muted">{row.k}</dt>
                  <dd className="num mt-1 text-lg font-semibold sm:text-xl">{row.v}</dd>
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
                      <Arrow className="mt-0.5 text-pine-600" />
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
    <Section tone="paper-2" labelledBy="home-proof">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <SectionHead id="home-proof" eyebrow={t.eyebrow} title={t.title} body={t.body} />
          <ButtonLink href={href(locale, "/methodology")} variant="ghost" arrow className="reveal mt-9">
            {t.cta}
          </ButtonLink>
        </div>
        <ol className="grid gap-4 sm:grid-cols-2">
          {t.items.map((it, i) => (
            <li key={it.title} className="reveal card-x p-6" style={delay(i * 70)}>
              <span className="num inline-flex size-8 items-center justify-center rounded-full bg-sun text-sm font-semibold text-ink">{i + 1}</span>
              <h3 className="display mt-4 text-2xl">{it.title}</h3>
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
    <Section labelledBy="home-faq">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.6fr] lg:gap-16">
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

/** Closing call to action, used at the foot of most pages: the complimentary first session, beside a campus photograph. */
export function FinalCta({ locale, dict, title, body }: P & { title?: string; body?: string }) {
  const t = dict.home.final;
  const photo = photoBySlug("cornell-3") ?? photoFor("cornell");
  const college = photo ? collegeBySlug(photo.college) : undefined;
  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="container-x">
        <div className="grid overflow-hidden rounded-[2.25rem] bg-sage lg:grid-cols-[1.15fr_1fr]">
          <div className="p-8 sm:p-12 lg:p-16">
            <Eyebrow className="text-pine-700">{dict.home.firstSession.eyebrow}</Eyebrow>
            <h2 className="display mt-5 max-w-xl text-4xl sm:text-5xl">{title ?? t.title}</h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/75">{body ?? t.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={href(locale, "/book")} size="lg" variant="accent" arrow>
                {t.primary}
              </ButtonLink>
              <ButtonLink href={href(locale, "/tools/readiness")} size="lg" variant="ghost">
                {t.secondary}
              </ButtonLink>
            </div>
            <ul className="mt-9 divide-y divide-pine-600/10 border-t border-pine-600/15 pt-3">
              {founders.map((f) => (
                <li key={f.slug} className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1 py-2.5">
                  <p className="w-14 text-sm font-semibold">{f.firstName}</p>
                  <ContactLines person={{ name: f.name, ...f.contact }} callLabel={dict.site.contact.call} emailLabel={dict.site.contact.email} className="!flex-row flex-wrap !gap-x-5 !text-sm text-ink/85" />
                </li>
              ))}
            </ul>
            <p className="mt-7 max-w-xl text-xs leading-relaxed text-ink/70">{dict.site.common.noGuarantee}</p>
          </div>
          <div className="relative min-h-[16rem] lg:min-h-0">
            {photo ? (
              <Image
                src={photo.file}
                alt={fmt(t.photoAlt, { subject: photo.subject, college: college?.name ?? "" })}
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
                style={{ objectPosition: photo.focus }}
              />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
