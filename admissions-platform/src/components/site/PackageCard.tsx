import type { Dictionary } from "@/content/en";
import { formatPrice, pricingStatus, type PackageRecord } from "@/data/pricing";
import { href, type Locale } from "@/i18n/config";
import { ButtonLink, Check, Tag, fmt } from "@/components/ui/primitives";

/**
 * One purchasable (or bookable) package with its full price and scope.
 *
 * In a grid, each card lays its five parts (name, price, what's included, who it suits, action) on the
 * parent's rows through `subgrid`, so prices and lists line up across a row of cards however long a name
 * or a tagline runs. `wide` is for a package that stands alone in its group: the same content in two columns.
 */
export function PackageCard({ pkg, locale, dict, wide = false }: { pkg: PackageRecord; locale: Locale; dict: Dictionary; wide?: boolean }) {
  const t = dict.pricing;
  const item = t.items[pkg.slug as keyof typeof t.items];
  if (!item) return null;
  const dark = Boolean(pkg.featured);
  const sub = dark ? "text-mist" : "text-muted";
  const perSession = pkg.sessions > 1 && pkg.billing === "once" ? formatPrice(Math.round(pkg.priceCents / pkg.sessions / 100) * 100) : null;
  const proposed = !pricingStatus.approved && pkg.billing !== "free";

  const head = (
    <div>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <h3 className="text-lg font-semibold leading-snug">{item.name}</h3>
        {pkg.featured ? <Tag tone="dark">{t.labels.popular}</Tag> : null}
      </div>
      <p className={`mt-1.5 ${sub}`}>{item.tagline}</p>
    </div>
  );
  const price = (
    <div className="pt-7">
      <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className="display text-5xl">{pkg.billing === "free" ? t.labels.free : formatPrice(pkg.priceCents)}</span>
        {pkg.billing === "month" ? <span className={`self-end pb-1 text-sm ${sub}`}>{t.labels.perMonth}</span> : null}
        {proposed ? (
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${dark ? "border-white/30 text-white/90" : "border-pine-600/25 text-pine-700"}`}>{dict.site.common.proposed}</span>
        ) : null}
      </p>
      <p className={`num mt-2.5 text-sm ${sub}`}>
        {pkg.sessions === 1 ? t.labels.session : fmt(t.labels.sessions, { n: pkg.sessions })} · {fmt(t.labels.minutes, { n: pkg.minutesPerSession })}
        {perSession ? ` · ${fmt(t.labels.perSession, { price: perSession })}` : ""}
      </p>
      {pkg.billing === "month" ? <p className={`mt-1 text-sm ${sub}`}>{t.labels.monthNote}</p> : null}
    </div>
  );
  const includes = (
    <ul className="space-y-2.5 text-[0.95rem]">
      {item.includes.map((line) => (
        <li key={line} className="flex gap-3">
          <Check className={`mt-1 ${dark ? "text-sun" : "text-pine-700"}`} />
          <span className={dark ? "text-paper/90" : "text-ink/85"}>{line}</span>
        </li>
      ))}
    </ul>
  );
  const bestFor = (
    <p className={`text-sm leading-relaxed ${sub}`}>
      <span className={`font-semibold ${dark ? "text-paper" : "text-ink"}`}>{t.labels.bestFor}:</span> {item.bestFor}
    </p>
  );
  const action = pkg.purchasable ? (
    <ButtonLink href={href(locale, `/checkout/${pkg.slug}`)} variant={dark ? "light" : "primary"} className="w-full">
      {t.labels.buy}
    </ButtonLink>
  ) : (
    // Booking the complimentary first session is the one amber action.
    <ButtonLink href={href(locale, "/book")} variant="accent" className="w-full" arrow>
      {t.labels.book}
    </ButtonLink>
  );
  const surface = `reveal scroll-mt-28 rounded-card border p-7 sm:p-8 ${dark ? "on-dark border-forest bg-forest text-paper" : "border-line bg-card"}`;

  if (wide) {
    return (
      <article id={pkg.slug} className={`${surface} grid gap-x-12 gap-y-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>
        <div>
          {head}
          {price}
        </div>
        <div className="space-y-6 md:row-span-2">
          {includes}
          {bestFor}
        </div>
        <div className="md:col-start-1 md:row-start-2 md:max-w-xs md:self-end">{action}</div>
      </article>
    );
  }

  return (
    <article id={pkg.slug} className={`${surface} row-span-5 grid grid-rows-subgrid gap-y-0`}>
      {head}
      {price}
      <div className="pt-7">{includes}</div>
      <div className="pt-6">{bestFor}</div>
      <div className="self-end pt-7">{action}</div>
    </article>
  );
}
