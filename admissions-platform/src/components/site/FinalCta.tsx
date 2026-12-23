import Image from "next/image";
import type { Dictionary } from "@/i18n/dictionaries";
import { href, type Locale } from "@/i18n/config";
import { ButtonLink } from "@/components/ui/primitives";
import { photoCredit } from "@/components/site/HeroPhoto";
import { photoBySlug, photoFor } from "@/lib/photos";
import "./close.css";

/**
 * Closing call to action, used at the foot of most pages: the complimentary first session, over a held
 * photograph. The founders' phone numbers and email addresses are in the footer, directly below it on every page.
 * `photo` is a college or photograph slug for a page that has its own picture (a college profile); every other page
 * uses the standing one.
 */
export function FinalCta({ locale, dict, title, body, photo: slug }: { locale: Locale; dict: Dictionary; title?: string; body?: string; photo?: string }) {
  const t = dict.home.final;
  const photo = (slug ? photoFor(slug) : undefined) ?? photoBySlug("cornell-3") ?? photoFor("cornell");
  return (
    <section className="site-close" aria-labelledby="site-close-title">
      {photo ? (
        <div className="site-close__pic">
          <Image src={photo.file} alt="" fill quality={60} sizes="(max-width: 899px) 70vw, 100vw" className="drift" style={{ objectPosition: photo.focus }} />
        </div>
      ) : null}
      <div className="site-close__words">
        <h2 id="site-close-title">
          <span className="rise-in">
            <span>{title ?? t.title}</span>
          </span>
        </h2>
        <p>{body ?? t.body}</p>
        <div className="site-close__act">
          <ButtonLink href={href(locale, "/book")} size="lg" variant="accent">
            {t.primary}
          </ButtonLink>
          <ButtonLink href={href(locale, "/tools/readiness")} size="lg" variant="ghost-dark">
            {t.secondary}
          </ButtonLink>
        </div>
      </div>
      <p className="site-close__small">
        {dict.site.common.noGuarantee}
        {photo ? ` ${photoCredit(photo, dict).line}` : ""}
      </p>
    </section>
  );
}
