import type { Dictionary } from "@/i18n/dictionaries";
import { href, type Locale } from "@/i18n/config";
import { ButtonLink, Eyebrow } from "@/components/ui/primitives";
import { founders } from "@/data/founders";
import { StarField } from "./StarField";

/** Three origins, one nearby star: the orbit graphic that carries the brand idea. */
function Orbit({ label }: { label: string }) {
  const cities = founders.map((f) => f.origin.city.split(",")[0]);
  return (
    <svg viewBox="0 0 600 600" role="img" aria-label={label} className="h-full w-full">
      <defs>
        <radialGradient id="ember-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ff7a50" stopOpacity="0.75" />
          <stop offset="35%" stopColor="#e4572e" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#e4572e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g fill="none" stroke="#e9ecf5">
        <circle cx="300" cy="300" r="278" strokeOpacity="0.1" />
        <circle cx="300" cy="300" r="212" strokeOpacity="0.14" strokeDasharray="2 7" className="orbit-slower" />
        <circle cx="300" cy="300" r="146" strokeOpacity="0.2" />
        <circle cx="300" cy="300" r="84" strokeOpacity="0.26" strokeDasharray="1 5" className="orbit-slow" />
      </g>
      {/* The near star */}
      <circle cx="300" cy="300" r="130" fill="url(#ember-glow)" className="ember-pulse" style={{ transformOrigin: "300px 300px" }} />
      <circle cx="300" cy="300" r="11" fill="#ff8a63" />
      <circle cx="300" cy="300" r="5" fill="#fff3ec" />
      {/* Three starting points. Shown only on wide screens: on narrower ones the graphic sits behind the headline, and the labels would run under the text. */}
      <g fontFamily="var(--font-mono)" fontSize="11" letterSpacing="1.4" fill="#aab1c2" className="hidden lg:block">
        <g>
          <circle cx="97" cy="238" r="4" fill="#e9ecf5" />
          <text x="110" y="242">{cities[0]?.toUpperCase()}</text>
        </g>
        <g>
          <circle cx="404" cy="197" r="4" fill="#e9ecf5" />
          <text x="416" y="201">{cities[1]?.toUpperCase()}</text>
        </g>
        <g>
          <circle cx="382" cy="497" r="4" fill="#e9ecf5" />
          <text x="394" y="501">{cities[2]?.toUpperCase()}</text>
        </g>
      </g>
    </svg>
  );
}

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.home.hero;
  return (
    <section className="on-dark relative isolate overflow-hidden bg-night text-paper">
      <StarField className="absolute inset-0 -z-10 h-full w-full" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-night to-transparent" />
      <div className="pointer-events-none absolute -right-52 -top-40 -z-10 size-[30rem] opacity-60 sm:-right-24 sm:top-6 sm:size-[38rem] lg:right-[-4rem] lg:top-10 lg:size-[44rem] lg:opacity-100">
        <Orbit label={t.starLabel} />
      </div>

      <div className="container-x relative pb-10 pt-20 sm:pt-28 lg:pt-36">
        <Eyebrow className="max-w-md text-mist">{t.eyebrow}</Eyebrow>
        <h1 className="display hero-title mt-7 max-w-[15ch] text-[3.1rem] sm:text-7xl lg:text-[6.5rem]">
          {t.titleA} <em className="text-ember">{t.titleB}</em>
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-mist sm:text-xl">{t.body}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href={href(locale, "/book")} size="lg" arrow>
            {t.primary}
          </ButtonLink>
          <ButtonLink href={href(locale, "/services")} size="lg" variant="ghost-dark">
            {t.secondary}
          </ButtonLink>
        </div>

        <dl className="mt-20 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-white/15 pt-8 lg:grid-cols-4">
          {t.facts.map((f) => (
            <div key={f.k}>
              <dt className="eyebrow text-mist/70">{f.k}</dt>
              <dd className="mt-2 text-[0.98rem] text-paper sm:text-base">{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
