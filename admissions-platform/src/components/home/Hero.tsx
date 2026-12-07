import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import { href, type Locale } from "@/i18n/config";
import { Arrow, ButtonLink, Check, Eyebrow, fmt } from "@/components/ui/primitives";
import { founders } from "@/data/founders";
import { collegeBySlug } from "@/lib/colleges";
import { photoBySlug } from "@/lib/photos";
import { HeroGallery, type Slide } from "./HeroGallery";
import { Island } from "@/components/site/Island";

/** Cornell first (where the founders study), then other campuses from the College Explorer. The first six we have a photograph of are shown. */
const GALLERY = ["cornell", "ucla", "michigan", "uc-berkeley", "georgia-tech", "unc-chapel-hill", "dartmouth", "columbia", "mit"];
const GALLERY_SIZE = 6;

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.home.hero;
  const slides: Slide[] = GALLERY.flatMap((slug) => {
    const photo = photoBySlug(slug);
    const college = collegeBySlug(slug);
    if (!photo || !college) return [];
    return [
      {
        src: photo.file,
        alt: fmt(dict.home.why.photoCaption, { subject: photo.subject, college: college.name }),
        name: college.name,
        place: `${college.city}, ${college.state}`,
        credit: fmt(t.credit, { author: photo.author, license: photo.license }),
        focus: photo.focus,
      },
    ];
  }).slice(0, GALLERY_SIZE);

  return (
    <section className="relative isolate overflow-hidden bg-white">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-10 -z-10 size-[36rem] rounded-full bg-sage/70 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-0 -z-10 size-[26rem] rounded-full bg-sun-100/70 blur-3xl" />
      <div className="container-x grid items-center gap-12 pb-14 pt-10 sm:pt-14 lg:grid-cols-[1.08fr_1fr] lg:gap-14 lg:pb-20">
        <div>
          <Eyebrow className="text-pine-700">{t.eyebrow}</Eyebrow>
          <h1 className="display hero-title mt-6 text-[2.7rem] sm:text-6xl xl:text-[4.4rem]">
            {t.titleA} <span className="text-pine-600">{t.titleB}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{t.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={href(locale, "/book")} size="lg" variant="accent" arrow>
              {t.primary}
            </ButtonLink>
            <ButtonLink href={href(locale, "/services")} size="lg" variant="ghost">
              {t.secondary}
            </ButtonLink>
          </div>
          <p className="mt-4 flex items-start gap-2 text-sm text-muted">
            <Check className="mt-0.5 text-leaf" />
            {t.reassurance}
          </p>

          <dl className="mt-10 grid gap-x-8 gap-y-5 border-t border-line pt-7 sm:grid-cols-3">
            {t.facts.map((f) => (
              <div key={f.k}>
                <dt className="text-sm text-muted">{f.k}</dt>
                <dd className="mt-1 font-semibold text-ink">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <Island name="HeroGallery" component={HeroGallery} props={{ slides, label: t.galleryLabel, slideLabel: t.slide, creditHref: href(locale, "/photo-credits") }} />

          {/* Who you will work with */}
          <Link
            href={href(locale, "/founders")}
            className="lift absolute -top-9 left-3 flex items-center gap-3 rounded-2xl border border-line bg-white py-3 pl-3 pr-5 shadow-[var(--shadow-soft)] sm:-left-8 sm:top-10"
          >
            <span className="flex -space-x-3">
              {founders.map((f) => (
                <span key={f.slug} className="relative inline-flex size-11 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-pine-100 text-sm font-semibold text-pine-700">
                  {f.photo ? <Image src={f.photo} alt="" fill sizes="44px" className="object-cover" style={{ objectPosition: f.photoPosition }} /> : <span aria-hidden="true">{f.initials}</span>}
                </span>
              ))}
            </span>
            <span>
              <span className="block text-xs text-muted">{t.cardMentors.title}</span>
              <span className="block text-sm font-semibold">{t.cardMentors.body}</span>
            </span>
          </Link>

          {/* The complimentary first session */}
          <Link
            href={href(locale, "/book")}
            className="lift absolute -right-2 bottom-24 hidden max-w-[15.5rem] rounded-2xl bg-sun p-4 text-ink shadow-[var(--shadow-soft)] sm:block lg:-right-6"
          >
            <span className="flex items-center justify-between gap-3 font-semibold leading-snug">
              {t.cardFirst.title}
              <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                <Arrow className="size-3.5" />
              </span>
            </span>
            <span className="mt-1.5 block text-sm leading-snug text-ink/80">{t.cardFirst.body}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
