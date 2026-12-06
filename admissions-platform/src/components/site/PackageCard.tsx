import type { Dictionary } from "@/content/en";
import { formatPrice, pricingStatus, type PackageRecord } from "@/data/pricing";
import { href, type Locale } from "@/i18n/config";
import { ButtonLink, Check, Tag, fmt } from "@/components/ui/primitives";

/** One purchasable (or bookable) package with its full price and scope. */
export function PackageCard({ pkg, locale, dict, compact = false }: { pkg: PackageRecord; locale: Locale; dict: Dictionary; compact?: boolean }) {
  const t = dict.pricing;
  const item = t.items[pkg.slug as keyof typeof t.items];
  if (!item) return null;
  const dark = Boolean(pkg.featured) && !compact;
  const sub = dark ? "text-mist" : "text-muted";
  const perSession = pkg.sessions > 1 && pkg.billing === "once" ? formatPrice(Math.round(pkg.priceCents / pkg.sessions / 100) * 100) : null;
  return (
    <article id={pkg.slug} className={`reveal flex scroll-mt-28 flex-col rounded-2xl border p-7 ${dark ? "on-dark border-night bg-night text-paper" : "border-line bg-card"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-lg font-semibold">{item.name}</h3>
        {pkg.featured && !compact ? <Tag tone={dark ? "dark" : "ember"}>{t.labels.popular}</Tag> : null}
      </div>
      <p className={`mt-1 ${sub}`}>{item.tagline}</p>
      <p className="mt-7 flex flex-wrap items-baseline gap-x-2">
        <span className="display text-5xl sm:text-6xl">{pkg.billing === "free" ? t.labels.free : formatPrice(pkg.priceCents)}</span>
        {pkg.billing === "month" ? <span className={`text-sm ${sub}`}>{t.labels.perMonth}</span> : null}
        {!pricingStatus.approved && pkg.billing !== "free" ? <span className={`eyebrow ${dark ? "text-ember" : "text-ember-700"}`}>{dict.site.common.proposed}</span> : null}
      </p>
      <p className={`num mt-2 text-xs ${sub}`}>
        {pkg.sessions === 1 ? t.labels.session : fmt(t.labels.sessions, { n: pkg.sessions })} · {fmt(t.labels.minutes, { n: pkg.minutesPerSession })}
        {perSession ? ` · ${fmt(t.labels.perSession, { price: perSession })}` : ""}
      </p>
      {pkg.billing === "month" ? <p className={`mt-1 text-xs ${sub}`}>{t.labels.monthNote}</p> : null}
      {compact ? null : (
        <>
          <ul className="mt-6 space-y-2.5 text-[0.95rem]">
            {item.includes.map((line) => (
              <li key={line} className="flex gap-3">
                <Check className={`mt-1 ${dark ? "text-ember" : "text-ember-700"}`} />
                <span className={dark ? "text-paper/90" : "text-ink/85"}>{line}</span>
              </li>
            ))}
          </ul>
          <p className={`mt-6 text-sm ${sub}`}>
            <span className={`font-medium ${dark ? "text-paper" : "text-ink"}`}>{t.labels.bestFor}:</span> {item.bestFor}
          </p>
        </>
      )}
      <div className="mt-auto pt-7">
        {pkg.purchasable ? (
          <ButtonLink href={href(locale, `/checkout/${pkg.slug}`)} variant={dark ? "light" : compact ? "ghost" : "dark"} className="w-full">
            {t.labels.buy}
          </ButtonLink>
        ) : (
          <ButtonLink href={href(locale, "/book")} variant="primary" className="w-full" arrow>
            {t.labels.book}
          </ButtonLink>
        )}
      </div>
    </article>
  );
}
