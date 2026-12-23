import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import { href, type Locale } from "@/i18n/config";
import { ButtonLink, Section, SectionHead, Tag, fmt } from "@/components/ui/primitives";
import { FaqJsonLd, FaqList } from "@/components/ui/Faq";
import { ContactLines } from "@/components/site/ContactMenu";
import { serviceMeta } from "@/content/en/services";
import { founderBySlug, founders } from "@/data/founders";
import { REGION_BY_STATE, collegeBySlug, colleges, dataLabels, fmtInt, fmtPct, fmtUsd, satTotalRange } from "@/lib/colleges";
import { photoFor } from "@/lib/photos";
import { formatPrice, packageBySlug, pricingStatus } from "@/data/pricing";
import usMap from "@/data/us-map.generated.json";
import { CollegeMap, type MapCollege } from "./CollegeMap";
import { CostExplorer } from "./CostExplorer";
import { FirstSessionPicker } from "./FirstSessionPicker";
import { Journey } from "./Journey";
import { ServiceTabs } from "./ServiceTabs";
import { Island } from "@/components/site/Island";
import { PhotoScene } from "@/components/site/PhotoScene";
import "./scenes.css";

type P = { locale: Locale; dict: Dictionary };

/** Three facts on one line under the opening, like the board held up before a take. */
export function Slate({ dict }: P) {
  return (
    <dl className="home-slate">
      {dict.home.hero.facts.map((f) => (
        <div key={f.k}>
          <dt>{f.k}</dt>
          <dd>{f.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The founders, one place after another. Where the browser can tie an animation to scrolling, the stage
 * holds still for three screens while each founder plays; everywhere else the three are set one under another.
 * A founder without a photograph is shown by their published score, never by a placeholder.
 */
export function RouteSection({ locale, dict }: P) {
  const t = dict.home.founders;
  const people = dict.founders.people;
  return (
    <section className="home-route" aria-labelledby="home-founders">
      <header className="home-route__head">
        <h2 id="home-founders">{t.title}</h2>
        <p>{t.body}</p>
      </header>
      <div className="home-route__track">
        <div className="home-route__stage">
          <ol className="home-cast" aria-hidden="true">
            {founders.map((f) => (
              <li key={f.slug}>{f.firstName}</li>
            ))}
          </ol>
          <ol className="home-beats">
            {founders.map((f) => {
              const p = people[f.slug];
              return (
                <li key={f.slug} className={f.photo ? "home-beat" : "home-beat home-beat--words"}>
                  <p className="home-beat__place">
                    <span className="home-beat__from">{dict.founders.page.from}</span> {p.origin}
                  </p>
                  {f.photo ? (
                    <div className="home-beat__pic">
                      <Image src={f.photo} alt={f.name} fill sizes="(min-width: 900px) 30vw, 60vw" style={{ objectPosition: f.photoPosition }} />
                    </div>
                  ) : null}
                  <p className="home-beat__score">
                    <span>{f.score.label}</span> {f.score.value}
                  </p>
                  <div className="home-beat__who">
                    <h3>{f.name}</h3>
                    <p className="home-beat__line">{p.headline}</p>
                    <p>
                      <Link className="link-underline inline-block py-2 font-semibold" href={href(locale, `/founders/${f.slug}`)}>
                        {fmt(dict.founders.page.profileCta, { name: f.firstName })}
                      </Link>
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** The founders' own admissions results, set as a run of type. Text only: we do not use university logos. */
export function AdmitsSection({ dict }: P) {
  const t = dict.home.admits;
  const names = [...new Set(founders.flatMap((f) => f.admitted))];
  return (
    <section className="home-admits" aria-labelledby="home-admits">
      <h2 id="home-admits">{t.label}</h2>
      <ul>
        {names.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
      <p>{t.note}</p>
    </section>
  );
}

/** What we can show in place of testimonials. It follows the admitted list, whose note already says "not client outcomes". */
export function ProofSection({ locale, dict }: P) {
  const t = dict.home.proof;
  return (
    <Section labelledBy="home-proof">
      <SectionHead id="home-proof" title={t.title} body={t.body} split />
      {/* Four plain statements, two by two: large enough to read as claims, not as a row of small cards. */}
      <ul className="mt-14 grid gap-x-16 sm:grid-cols-2">
        {t.items.map((it) => (
          <li key={it.title} className="grid gap-x-8 gap-y-3 border-t border-line pb-10 pt-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-baseline">
            <h3 className="display text-5xl">{it.title}</h3>
            <p className="max-w-[40ch] leading-relaxed text-muted">{it.body}</p>
          </li>
        ))}
      </ul>
      <Link href={href(locale, "/methodology")} className="link-underline inline-block py-2 font-semibold">
        {t.cta}
      </Link>
    </Section>
  );
}

export function FirstSessionSection({ locale, dict }: P) {
  const t = dict.home.firstSession;
  return (
    <Section tone="paper-2" labelledBy="home-first" id="first-session">
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)]">
        <div>
          <SectionHead id="home-first" title={t.title} body={t.body} />
          <div className="mt-10 max-w-xl">
            <p className="kicker">{t.aside}</p>
            <ul className="mt-3 border-t border-line">
              {founders.map((f) => (
                <li key={f.slug} className="grid gap-x-6 border-b border-line py-2 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:items-center">
                  <p className="pt-2 font-semibold sm:pt-0">{f.firstName}</p>
                  <ContactLines person={{ name: f.name, ...f.contact }} callLabel={dict.site.contact.call} emailLabel={dict.site.contact.email} className="sm:!flex-row sm:flex-wrap sm:gap-x-6" />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">{t.fine}</p>
          </div>
        </div>
        <div className="lg:pt-3">
          <Island name="FirstSessionPicker" component={FirstSessionPicker} props={{ options: t.options, chooseLabel: t.chooseLabel, cta: t.cta, bookHref: href(locale, "/book") }} />
        </div>
      </div>
    </Section>
  );
}

/** The free first session, then three ways to continue: the smallest, a typical course, the largest. Full list on the pricing page. */
const PRICE_PREVIEW = ["intro-consultation", "single-session", "test-prep-12", "senior-year"];

export function PricingSection({ locale, dict }: P) {
  const t = dict.home.pricing;
  const pt = dict.pricing;
  return (
    // The price list is the page's one sheet of bone: a document lit on the table, every figure in plain sight.
    <Section labelledBy="home-pricing" className="bone">
      <SectionHead id="home-pricing" title={t.title} body={t.body} split />
      {/* A price list, not a row of look-alike cards: name, what you get, the figure. */}
      <ul className="mt-14 border-t border-line">
        {PRICE_PREVIEW.map((slug) => {
          const pkg = packageBySlug(slug);
          const item = pt.items[slug as keyof typeof pt.items];
          if (!pkg || !item) return null;
          const free = pkg.billing === "free";
          return (
            <li key={slug} className="group relative grid items-baseline gap-x-10 gap-y-2 border-b border-line py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(9rem,auto)]">
              <div>
                <h3 className="text-xl font-[650] leading-snug sm:text-2xl">
                  {/* The link's hit area is stretched over the whole row, so a thumb does not have to find the words. */}
                  <Link href={`${href(locale, "/pricing")}#${slug}`} className="link-underline after:absolute after:inset-0 after:content-['']">
                    {item.name}
                  </Link>
                </h3>
                <p className="mt-1.5 max-w-[44ch] text-muted">{item.tagline}</p>
              </div>
              <p className="num text-sm text-muted">
                {pkg.sessions === 1 ? pt.labels.session : fmt(pt.labels.sessions, { n: pkg.sessions })} · {fmt(pt.labels.minutes, { n: pkg.minutesPerSession })}
              </p>
              <p className={`display num text-6xl md:text-right ${free ? "text-lamp" : ""}`}>{free ? pt.labels.free : formatPrice(pkg.priceCents)}</p>
            </li>
          );
        })}
      </ul>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
        <p className="max-w-[60ch] text-xs leading-relaxed text-muted">{pricingStatus.approved ? "" : t.proposedNote}</p>
        <ButtonLink href={href(locale, "/pricing")} variant="ghost">
          {t.cta}
        </ButtonLink>
      </div>
    </Section>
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
  const reasons: { title: string; meta?: string; body: string; link?: { href: string; label: string } }[] = [
    { title: t.cycle.title, meta: t.cycle.stat, body: t.cycle.body },
    { title: t.personal.title, body: t.personal.body },
    { title: t.accountable.title, body: t.accountable.body },
    { title: t.accessible.title, body: t.accessible.body, link: { href: href(locale, "/pricing"), label: t.accessible.cta } },
    { title: `${t.languages.stat} ${t.languages.title}`, body: t.languages.body },
  ];
  return (
    <section aria-labelledby="home-why" className="bg-paper-2 text-ink">
      {/* A wide shot of the campus the figure is about, straight after the sheet of bone: a hard cut. */}
      <PhotoScene photo="cornell-2" dict={dict} cut tall to="paper-2">
        <SectionHead id="home-why" title={t.title} body={t.body} split onPhoto />
        {/* One sourced figure, set as large as the screen allows. */}
        <div className="scene__figure">
          <p className="scene__num">
            <span>{fmt(t.rate.stat, values)}</span>
          </p>
          <div className="scene__note">
            <p>{fmt(t.rate.body, values)}</p>
            <p>{t.rate.source}</p>
          </div>
        </div>
      </PhotoScene>
      <div className="container-x pb-20 pt-10 sm:pb-28">
        <ul className="border-t border-line">
          {reasons.map((r) => (
            <li key={r.title} className="grid gap-x-12 gap-y-3 border-b border-line py-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-baseline">
              <div>
                <h3 className="display text-5xl">{r.title}</h3>
                {r.meta ? <p className="num mt-1.5 text-sm font-semibold text-lamp">{r.meta}</p> : null}
              </div>
              <div>
                <p className="max-w-[52ch] text-lg leading-relaxed text-ink/85">{r.body}</p>
                {r.link ? (
                  <Link href={r.link.href} className="link-underline mt-1 inline-block py-2 font-semibold">
                    {r.link.label}
                  </Link>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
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
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <SectionHead id="home-services" title={t.title} />
        <ButtonLink href={href(locale, "/services")} variant="ghost">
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
      <SectionHead id="home-journey" title={t.title} body={t.body} split />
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
              credit: `${fmt(dict.home.hero.credit, { author: photo.author, license: photo.license })}. ${dict.site.common.photoTreated}`,
            }
          : null,
      },
    ];
  });
  const f = dict.colleges.explorer.filters;
  return (
    <Section labelledBy="home-map">
      <SectionHead id="home-map" title={fmt(t.title, { count: colleges.length })} body={t.body} split />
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
        <path d={usMap.nation} fill="#1b2330" />
        <path d={usMap.borders} fill="none" stroke="#090c11" strokeWidth="1.2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </Island>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-4">
        <p className="max-w-[60ch] text-xs leading-relaxed text-muted">{fmt(t.note, { admYear: dataLabels.admissionsYear ?? "", costYear: dataLabels.costAcademicYear ?? "" })}</p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={href(locale, "/colleges")} variant="ghost">
            {t.cta}
          </ButtonLink>
          <ButtonLink href={href(locale, "/colleges/compare")} variant="ghost">
            {t.compareCta}
          </ButtonLink>
        </div>
      </div>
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
    <section aria-labelledby="home-cost" className="bg-paper-2 text-ink">
      {/* The second wide shot, two thirds of the way down: another campus, because the list below is all of them. */}
      <PhotoScene photo="washu" dict={dict} to="paper-2">
        <SectionHead id="home-cost" title={t.title} body={t.body} split onPhoto />
      </PhotoScene>
      <div className="container-x pb-20 sm:pb-28">
        <Island
          name="CostExplorer"
          component={CostExplorer}
          props={{
            rows,
            brackets: Object.entries(income).map(([key, label]) => ({ key, label })),
            labels: { income: t.incomeLabel, net: t.net, sticker: t.sticker, showAll: t.showAll, showFewer: t.showFewer, none: dict.site.common.notPublished },
          }}
        />
        <p className="mt-5 max-w-[60ch] text-xs leading-relaxed text-muted">{fmt(t.note, { costYear: dataLabels.costAcademicYear ?? "" })}</p>
      </div>
    </section>
  );
}

export function DifferentSection({ dict }: P) {
  const t = dict.home.different;
  return (
    <Section labelledBy="home-different">
      <SectionHead id="home-different" title={t.title} body={t.body} split />
      <table className="mt-14 w-full border-collapse border-t border-line text-left">
        <caption className="sr-only">{t.title}</caption>
        <thead className="hidden lg:table-header-group">
          <tr className="border-b border-line">
            <th scope="col" className="w-[22%] py-4 pr-8">
              <span className="sr-only">Topic</span>
            </th>
            <th scope="col" className="w-[36%] py-4 pr-8 text-sm font-semibold text-muted">
              {t.colA}
            </th>
            <th scope="col" className="py-4 text-sm font-semibold text-lamp">
              {t.colB}
            </th>
          </tr>
        </thead>
        <tbody>
          {t.rows.map((r) => (
            <tr key={r.topic} className="block border-b border-line py-6 lg:table-row lg:py-0">
              <th scope="row" className="display block pb-3 align-top text-3xl lg:table-cell lg:py-7 lg:pr-8">
                {r.topic}
              </th>
              <td className="block pb-3 align-top leading-relaxed text-muted lg:table-cell lg:py-7 lg:pr-8">
                <span className="eyebrow mb-1 block lg:hidden">{t.colA}</span>
                {r.a}
              </td>
              <td className="block align-top leading-relaxed text-ink lg:table-cell lg:py-7">
                <span className="eyebrow mb-1 block text-lamp lg:hidden">{t.colB}</span>
                {r.b}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-5 max-w-[60ch] text-xs leading-relaxed text-muted">{t.footnote}</p>
    </Section>
  );
}

export function ParentsSection({ locale, dict }: P) {
  const t = dict.home.parents;
  const r = t.report;
  return (
    <Section tone="paper-2" labelledBy="home-parents">
      <SectionHead id="home-parents" title={t.title} body={t.body} split />
      <div className="mt-14 grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)]">
        <div>
          <ul className="border-t border-line">
            {t.points.map((p) => (
              <li key={p.title} className="border-b border-line py-5">
                <h3 className="text-xl font-[650] leading-snug">{p.title}</h3>
                <p className="mt-1.5 max-w-[52ch] leading-relaxed text-muted">{p.body}</p>
              </li>
            ))}
          </ul>
          <ButtonLink href={href(locale, "/parents")} variant="ghost" className="mt-9">
            {t.cta}
          </ButtonLink>
        </div>

        {/* A demonstration of the monthly report, set as the sheet of paper a parent would be sent.
            Invented content, clearly labelled. It is the one light object on the page. */}
        <figure className="self-start lg:sticky lg:top-28">
          <div className="on-light rounded-card bg-ink p-6 text-paper sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Tag tone="dark">{dict.site.common.demoLabel}</Tag>
              <span className="num text-xs text-paper/70">{r.period}</span>
            </div>
            <h3 className="display mt-6 text-4xl">{t.reportTitle}</h3>
            <p className="mt-1.5 text-sm text-paper/70">{r.student}</p>
            <dl className="mt-7 grid grid-cols-3 border-y border-paper/20">
              {r.rows.map((row) => (
                <div key={row.k} className="border-l border-paper/20 px-3 py-4 first:border-l-0 first:pl-0 sm:px-5">
                  <dt className="text-xs text-paper/70">{row.k}</dt>
                  <dd className="display num mt-2 text-3xl">{row.v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-7 grid gap-7 sm:grid-cols-2">
              <div>
                <h4 className="eyebrow text-paper/70">{r.doneTitle}</h4>
                <ul className="mt-2.5 space-y-2 text-sm leading-snug">
                  {r.done.map((d) => (
                    <li key={d} className="border-t border-paper/15 pt-2">
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="eyebrow text-paper/70">{r.nextTitle}</h4>
                <ul className="mt-2.5 space-y-2 text-sm leading-snug">
                  {r.next.map((d) => (
                    <li key={d} className="border-t border-paper/15 pt-2">
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-7 border-t border-paper/20 pt-5">
              <h4 className="eyebrow text-paper/70">{r.noteTitle}</h4>
              <p className="mt-2 text-sm leading-relaxed">{r.note}</p>
            </div>
          </div>
          <figcaption className="mt-3 text-xs text-muted">{t.reportDemo}</figcaption>
        </figure>
      </div>
    </Section>
  );
}

export function FaqSection({ locale, dict }: P) {
  const t = dict.home.faq;
  return (
    <Section labelledBy="home-faq">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="self-start lg:sticky lg:top-28">
          <SectionHead id="home-faq" title={t.title} size="sub" />
          <ButtonLink href={href(locale, "/faq")} variant="ghost" className="mt-8">
            {t.cta}
          </ButtonLink>
        </div>
        {/* The first question is the one every parent has, so its answer is open. */}
        <FaqList items={t.items} openFirst />
      </div>
      <FaqJsonLd items={t.items} />
    </Section>
  );
}
