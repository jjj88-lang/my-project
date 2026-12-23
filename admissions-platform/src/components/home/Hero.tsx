import Image from "next/image";
import type { Dictionary } from "@/i18n/dictionaries";
import { href, type Locale } from "@/i18n/config";
import { ButtonLink, Rise } from "@/components/ui/primitives";
import { photoCredit } from "@/components/site/HeroPhoto";
import { photoBySlug, photoFor } from "@/lib/photos";
import "./scenes.css";

/** A waterfall, not a named university building: the first picture must not read as a university's own page. */
const HERO_PHOTO = "cornell-4";

/**
 * The opening: one photograph held behind a title card. The independence line and the photo credit are
 * part of the first screen. No client JavaScript; every movement is CSS and the page reads complete without it.
 */
export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const t = dict.home.hero;
  const photo = photoBySlug(HERO_PHOTO) ?? photoFor("cornell");
  const [lineOne, lineTwo] = splitTitle(t.titleA);
  const firstWords = lineOne.split(" ").length;

  return (
    <section className="home-hero" aria-labelledby="home-title">
      {photo ? (
        <div className="home-hero__pic">
          {/* Dark and under type, so a phone takes a narrower copy than its full pixel density: it paints sooner. */}
          <Image src={photo.file} alt="" fill quality={60} loading="eager" fetchPriority="high" sizes="(max-width: 899px) 70vw, 100vw" style={{ objectPosition: photo.focus }} />
        </div>
      ) : null}
      <div className="home-hero__words">
        <div className="home-titlebox">
          <h1 id="home-title" className="home-title">
            <span className="home-title__row">
              <Rise text={lineOne} />
            </span>{" "}
            {lineTwo ? (
              <>
                <span className="home-title__row">
                  <Rise text={lineTwo} from={firstWords + 2} />
                </span>{" "}
              </>
            ) : null}
            <span className="home-title__then">{t.titleB}</span>
          </h1>
        </div>
        <div className="home-offer">
          <p>{t.body}</p>
          <div className="home-offer__act">
            <ButtonLink href={href(locale, "/book")} size="lg" variant="accent">
              {t.primary}
            </ButtonLink>
            <p className="home-note">{t.reassurance}</p>
          </div>
        </div>
      </div>
      <p className="home-credit">
        {firstSentences(dict.site.common.independent, 2)}
        {photo ? ` ${photoCredit(photo, dict).line}` : ""}
      </p>
    </section>
  );
}

/** "We just went through it." → ["We just went", "through it."], the two rows of the title card. Unspaced scripts stay on one row. */
function splitTitle(title: string): [string, string] {
  const words = title.split(" ");
  if (words.length < 2) return [title, ""];
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}

/** The first sentences of a passage, in any of the three languages. */
function firstSentences(text: string, count: number) {
  const parts = text.match(/[^.。]+[.。]\s*/g);
  return parts ? parts.slice(0, count).join("").trim() : text;
}
