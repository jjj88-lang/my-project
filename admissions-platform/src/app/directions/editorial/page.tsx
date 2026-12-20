import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Noto_Serif_Display, Schibsted_Grotesk } from "next/font/google";
import { campus, copy } from "../content";
import { Switcher, Words } from "../parts";
import "./editorial.css";

/**
 * Direction B, "The Feature". The homepage as the opening spread of a magazine feature:
 * a headline that steps into a large photograph, a standfirst, portraits with captions, and a
 * photo essay of the colleges the founders were admitted to. No client JavaScript.
 */
const display = Noto_Serif_Display({ subsets: ["latin"], axes: ["wdth"], variable: "--b-display", display: "swap" });
const text = Schibsted_Grotesk({ subsets: ["latin"], variable: "--b-text", display: "swap" });

export const metadata: Metadata = { title: "Direction B: The Feature" };

export default function EditorialDirection() {
  const hero = campus("cornell-2");
  const { people } = copy.founders;
  const [lineOne, lineTwo] = splitTitle(copy.hero.titleA);

  return (
    <div className={`dxb ${display.variable} ${text.variable}`}>
      <a className="dx-skip" href="#content">
        Skip to content
      </a>

      <header className="b-top">
        <Link className="b-mark" href={copy.footer.home.href} prefetch={false}>
          {copy.brand}
        </Link>
        <nav aria-label="Main">
          <ul className="b-nav">
            {copy.nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} prefetch={false}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link className="b-btn b-btn--small" href={copy.book.href} prefetch={false}>
          {copy.book.short}
        </Link>
      </header>

      <main id="content">
        <section className="b-hero" aria-labelledby="b-title">
          <figure className="b-photo">
            <div className="b-photo__cut">
              <div className="b-photo__in">
                <Image src={hero.photo.file} alt={hero.caption} fill priority sizes="(min-width: 900px) 60vw, 70vw" style={{ objectPosition: hero.photo.focus }} />
              </div>
            </div>
            <figcaption>
              {hero.caption}. {hero.credit}. Cropped.
            </figcaption>
          </figure>

          <h1 id="b-title" className="b-title">
            <span className="b-title__row">
              <Words text={lineOne} className="b-word" />
            </span>{" "}
            <span className="b-title__row">
              <Words text={lineTwo} className="b-word b-word--late" />
            </span>
          </h1>

          <div className="b-lede">
            <p className="b-deck">{copy.hero.titleB}</p>
            <p className="b-standfirst">{copy.hero.body}</p>
            <div className="b-act">
              <Link className="b-btn" href={copy.book.href} prefetch={false}>
                {copy.book.label}
              </Link>
              <p>{copy.hero.reassurance}</p>
            </div>
          </div>

          <dl className="b-facts">
            {copy.hero.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className="b-indep">{copy.independentShort}</p>
        </section>

        <section className="b-people" aria-labelledby="b-people-title">
          <h2 id="b-people-title">{copy.founders.title}</h2>
          <p className="b-people__intro">{copy.founders.body}</p>
          <ol className="b-cast">
            {people.map((p) => (
              <li key={p.slug} className={p.photo ? "b-person" : "b-person b-person--words"}>
                {p.photo ? (
                  <div className="b-person__pic">
                    <Image src={p.photo} alt={p.name} fill sizes="(min-width: 900px) 30vw, 88vw" style={{ objectPosition: p.photoPosition }} />
                  </div>
                ) : (
                  <p className="b-person__figure" aria-hidden="true">
                    <span>{p.score.label}</span>
                    {p.score.value}
                  </p>
                )}
                <div className="b-person__words">
                  <h3>{p.name}</h3>
                  <p className="b-person__meta">
                    <span>
                      {copy.founders.from} {p.origin}
                    </span>
                    <span>
                      {p.score.label} {p.score.value}
                    </span>
                  </p>
                  <p className="b-person__line">{p.headline}</p>
                  <Link className="b-link" href={p.href} prefetch={false}>
                    {p.profileLabel}
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="b-essay" aria-labelledby="b-essay-title">
          <div className="b-essay__stage">
            <header className="b-essay__head">
              <h2 id="b-essay-title">{copy.admits.label}</h2>
              <p>{copy.admits.note}</p>
            </header>
            <ol className="b-reel" tabIndex={0} aria-label={copy.admits.label}>
              {copy.admits.photos.map((a) => (
                <li key={a.name}>
                  <figure>
                    <div className="b-reel__pic">
                      <Image src={a.photo.file} alt={a.caption} fill sizes="(min-width: 900px) 46vw, 82vw" style={{ objectPosition: a.photo.focus }} />
                    </div>
                    <figcaption>
                      <strong>{a.name}</strong>
                      <span>
                        {a.photo.subject}. {a.credit}.
                      </span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="b-close" aria-labelledby="b-close-title">
          <h2 id="b-close-title">{copy.firstSession.title}</h2>
          <div>
            <p>{copy.firstSession.body}</p>
            <Link className="b-btn b-btn--paper" href={copy.book.href} prefetch={false}>
              {copy.book.label}
            </Link>
          </div>
        </section>

        <footer className="b-foot">
          <p className="b-mark">{copy.brand}</p>
          <div>
            <p>{copy.footer.independent}</p>
            <p>{copy.footer.noGuarantee}</p>
          </div>
          <Link className="b-link" href={copy.footer.photoCredits.href} prefetch={false}>
            {copy.footer.photoCredits.label}
          </Link>
        </footer>
        <Switcher current="editorial" />
      </main>
    </div>
  );
}

/** "We just went through it." → ["We just went", "through it."], the two lines of the headline. */
function splitTitle(title: string): [string, string] {
  const words = title.split(" ");
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}
