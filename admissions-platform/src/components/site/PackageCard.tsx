import type { Dictionary } from "@/content/en";
import { formatPrice, pricingStatus, type PackageRecord } from "@/data/pricing";
import { href, type Locale } from "@/i18n/config";
import { ButtonLink, Tag, fmt } from "@/components/ui/primitives";

/**
 * One purchasable (or bookable) package, set as a row of a price list: what it is and who it suits on the
 * left, what is included in the middle, the price and the action on the right. Every row shares the same
 * three columns, so the prices line up down the whole page.
 */
export function PackageCard({ pkg, locale, dict }: { pkg: PackageRecord; locale: Locale; dict: Dictionary; wide?: boolean }) {
  const t = dict.pricing;
  const item = t.items[pkg.slug as keyof typeof t.items];
  if (!item) return null;
  const free = pkg.billing === "free";
  const perSession = pkg.sessions > 1 && pkg.billing === "once" ? formatPrice(Math.round(pkg.priceCents / pkg.sessions / 100) * 100) : null;
  const proposed = !pricingStatus.approved && !free;

  return (
    <article id={pkg.slug} className="grid scroll-mt-28 gap-x-12 gap-y-7 border-t border-line py-9 lg:grid-cols-[minmax(0,4fr)_minmax(0,4.5fr)_minmax(0,3.5fr)] lg:py-11">
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="text-2xl font-[650] leading-snug">{item.name}</h3>
          {pkg.featured ? <Tag tone="accent">{t.labels.popular}</Tag> : null}
        </div>
        <p className="mt-2 max-w-[40ch] text-lg leading-relaxed text-muted">{item.tagline}</p>
        <p className="mt-5 max-w-[44ch] text-sm leading-relaxed text-muted">
          <span className="font-semibold text-ink/85">{t.labels.bestFor}:</span> {item.bestFor}
        </p>
      </div>

      {/* On a phone the price comes straight after the name; on a wide screen it is the right-hand column. */}
      <ul className="order-3 self-start border-t border-line text-[0.9375rem] lg:order-2">
        {item.includes.map((line) => (
          <li key={line} className="border-b border-line py-2.5 leading-snug text-ink/90">
            {line}
          </li>
        ))}
      </ul>

      <div className="order-2 lg:order-3 lg:text-right">
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 lg:justify-end">
          <span className={`display num text-7xl ${free ? "text-lamp" : ""}`}>{free ? t.labels.free : formatPrice(pkg.priceCents)}</span>
          {pkg.billing === "month" ? <span className="text-sm text-muted">{t.labels.perMonth}</span> : null}
        </p>
        <p className="num mt-3 text-sm text-muted">
          {pkg.sessions === 1 ? t.labels.session : fmt(t.labels.sessions, { n: pkg.sessions })} · {fmt(t.labels.minutes, { n: pkg.minutesPerSession })}
          {perSession ? ` · ${fmt(t.labels.perSession, { price: perSession })}` : ""}
        </p>
        {pkg.billing === "month" ? <p className="mt-1 text-sm text-muted">{t.labels.monthNote}</p> : null}
        {proposed ? (
          <p className="mt-3">
            <Tag>{dict.site.common.proposed}</Tag>
          </p>
        ) : null}
        <div className="mt-6">
          {pkg.purchasable ? (
            <ButtonLink href={href(locale, `/checkout/${pkg.slug}`)} variant="ghost">
              {t.labels.buy}
            </ButtonLink>
          ) : (
            // Booking the complimentary first session is the page's one solid plate.
            <ButtonLink href={href(locale, "/book")} variant="accent">
              {t.labels.book}
            </ButtonLink>
          )}
        </div>
      </div>
    </article>
  );
}
