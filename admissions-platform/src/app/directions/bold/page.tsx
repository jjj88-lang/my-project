import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Mona_Sans } from "next/font/google";
import { campus, copy } from "../content";
import { Switcher } from "../parts";
import "./bold.css";

/**
 * Direction C, "Blaze". A trail blaze is a painted rectangle that marks the path; two blazes
 * with one set to the side mean the trail turns. The page is one blaze orange, the type is
 * oversized, and the two headline sentences sit like a double blaze. No client JavaScript.
 */
const font = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--c-font", display: "swap" });

export const metadata: Metadata = { title: "Direction C: Blaze" };

export default function BoldDirection() {
  const hero = campus("cornell");
  const { people } = copy.founders;

  return (
    <div className={`dxc ${font.variable}`}>
      <a className="dx-skip" href="#content">
        Skip to content
      </a>

      <header className="c-top">
        <Link className="c-mark" href={copy.footer.home.href} prefetch={false}>
          {copy.brand}
        </Link>
        <nav aria-label="Main">
          <ul className="c-nav">
            {copy.nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} prefetch={false}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link className="c-btn c-btn--small" href={copy.book.href} prefetch={false}>
          {copy.book.short}
        </Link>
      </header>

      <main id="content">
        <section className="c-hero" aria-labelledby="c-title">
          <h1 id="c-title" className="c-title">
            <span className="c-say c-say--one">
              <span>{copy.hero.titleA}</span>
            </span>{" "}
            <span className="c-say c-say--two">
              <span>{copy.hero.titleB}</span>
            </span>
          </h1>
          <figure className="c-window">
            <div className="c-window__pic">
              <Image src={hero.photo.file} alt={hero.caption} fill priority sizes="(min-width: 900px) 24vw, 30vw" style={{ objectPosition: hero.photo.focus }} />
            </div>
          </figure>
          <div className="c-offer">
            <p>{copy.hero.body}</p>
            <div className="c-offer__act">
              <Link className="c-btn" href={copy.book.href} prefetch={false}>
                {copy.book.label}
              </Link>
              <p>{copy.hero.reassurance}</p>
            </div>
          </div>
          <p className="c-fine">
            {copy.independentShort} {hero.caption}. {hero.credit}. Cropped.
          </p>
        </section>

        <section className="c-lanes" aria-labelledby="c-lanes-title">
          <header className="c-lanes__head">
            <h2 id="c-lanes-title">{copy.founders.title}</h2>
            <p>{copy.founders.body}</p>
          </header>
          <ol>
            {people.map((p) => (
              <li key={p.slug} className="c-lane">
                <p className="c-lane__place" aria-hidden="true">
                  <span>{p.origin}</span>
                </p>
                <div className={p.photo ? "c-lane__mark" : "c-lane__mark c-lane__mark--paint"}>
                  {p.photo ? <Image src={p.photo} alt={p.name} fill sizes="(min-width: 900px) 20vw, 44vw" style={{ objectPosition: p.photoPosition }} /> : null}
                </div>
                <div className="c-lane__who">
                  <h3>{p.name}</h3>
                  <p className="c-lane__from">
                    {copy.founders.from} {p.origin}
                  </p>
                  <p className="c-lane__line">{p.headline}</p>
                  <Link className="c-link" href={p.href} prefetch={false}>
                    {p.profileLabel}
                  </Link>
                </div>
                <p className="c-lane__score">
                  <span>{p.score.label}</span> {p.score.value}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section className="c-admits" aria-labelledby="c-admits-title">
          <h2 id="c-admits-title">{copy.admits.label}</h2>
          <ul className="c-names">
            {copy.admits.names.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
          <p>{copy.admits.note}</p>
        </section>

        <section className="c-close" aria-labelledby="c-close-title">
          <h2 id="c-close-title">{copy.firstSession.title}</h2>
          <div>
            <p>{copy.firstSession.body}</p>
            <Link className="c-btn c-btn--blaze" href={copy.book.href} prefetch={false}>
              {copy.book.label}
            </Link>
          </div>
        </section>

        <footer className="c-foot">
          <p className="c-mark">{copy.brand}</p>
          <div>
            <p>{copy.footer.independent}</p>
            <p>{copy.footer.noGuarantee}</p>
          </div>
          <Link className="c-link" href={copy.footer.photoCredits.href} prefetch={false}>
            {copy.footer.photoCredits.label}
          </Link>
        </footer>
        <Switcher current="bold" />
      </main>
    </div>
  );
}
