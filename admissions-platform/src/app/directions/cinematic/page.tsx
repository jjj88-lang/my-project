import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Hanken_Grotesk, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { campus, copy } from "../content";
import { Switcher, Words } from "../parts";
import "./cinematic.css";

/**
 * Direction A, "Blue Hour". A film at dusk: one photograph held full-screen, title-card type,
 * and a scene that plays as the visitor scrolls (the three places the founders applied from).
 * No client JavaScript: every movement is CSS, and the page reads complete without any of it.
 */
const display = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--a-display", display: "swap" });
const text = Hanken_Grotesk({ subsets: ["latin"], variable: "--a-text", display: "swap" });

export const metadata: Metadata = { title: "Direction A: Blue Hour" };

export default function CinematicDirection() {
  const hero = campus("cornell-4");
  const close = campus("cornell-3");
  const { people } = copy.founders;
  const [lineOne, lineTwo] = splitTitle(copy.hero.titleA);

  return (
    <div className={`dxa ${display.variable} ${text.variable}`}>
      <a className="dx-skip" href="#content">
        Skip to content
      </a>

      <header className="a-top">
        <Link className="a-mark" href={copy.footer.home.href} prefetch={false}>
          {copy.brand}
        </Link>
        <nav aria-label="Main">
          <ul className="a-nav">
            {copy.nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} prefetch={false}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link className="a-btn a-btn--quiet" href={copy.book.href} prefetch={false}>
          {copy.book.short}
        </Link>
      </header>

      <main id="content">
        <section className="a-hero" aria-labelledby="a-title">
          <div className="a-hero__pic">
            <Image src={hero.photo.file} alt="" fill priority sizes="100vw" style={{ objectPosition: hero.photo.focus }} />
          </div>
          <div className="a-hero__words">
            <div className="a-titlebox">
              <h1 id="a-title" className="a-title">
              <span className="a-title__row">
                <Words text={lineOne} className="a-word" />
              </span>{" "}
              <span className="a-title__row">
                <Words text={lineTwo} className="a-word a-word--late" />
              </span>{" "}
              <span className="a-title__then">{copy.hero.titleB}</span>
              </h1>
            </div>
            <div className="a-offer">
              <p>{copy.hero.body}</p>
              <div className="a-offer__act">
                <Link className="a-btn" href={copy.book.href} prefetch={false}>
                  {copy.book.label}
                </Link>
                <p className="a-note">{copy.hero.reassurance}</p>
              </div>
            </div>
          </div>
          <p className="a-credit">
            {copy.independentShort} {hero.caption}. {hero.credit}. Shown darkened and cropped.
          </p>
        </section>

        <div className="a-sheet">
          <section className="a-route" aria-labelledby="a-route-title">
            <header className="a-route__head">
              <h2 id="a-route-title">{copy.founders.title}</h2>
              <p>{copy.founders.body}</p>
            </header>

            <div className="a-route__track">
              <div className="a-route__stage">
                <ol className="a-cast" aria-hidden="true">
                  {people.map((p) => (
                    <li key={p.slug}>{p.firstName}</li>
                  ))}
                </ol>
                <ol className="a-beats">
                  {people.map((p) => (
                    <li key={p.slug} className={p.photo ? "a-beat" : "a-beat a-beat--words"}>
                      <p className="a-beat__place">
                        <span className="a-beat__from">{copy.founders.from}</span> {p.origin}
                      </p>
                      {p.photo ? (
                        <div className="a-beat__pic">
                          <Image src={p.photo} alt={p.name} fill sizes="(min-width: 900px) 30vw, 60vw" style={{ objectPosition: p.photoPosition }} />
                        </div>
                      ) : null}
                      <p className="a-beat__score">
                        <span>{p.score.label}</span> {p.score.value}
                      </p>
                      <div className="a-beat__who">
                        <h3>{p.name}</h3>
                        <p className="a-beat__line">{p.headline}</p>
                        <Link className="a-link" href={p.href} prefetch={false}>
                          {p.profileLabel}
                        </Link>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          <section className="a-admits" aria-labelledby="a-admits-title">
            <h2 id="a-admits-title">{copy.admits.label}</h2>
            <ul>
              {copy.admits.names.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <p>{copy.admits.note}</p>
          </section>

          <section className="a-close" aria-labelledby="a-close-title">
            <div className="a-close__pic">
              <Image src={close.photo.file} alt="" fill sizes="100vw" style={{ objectPosition: close.photo.focus }} />
            </div>
            <div className="a-close__words">
              <h2 id="a-close-title">{copy.firstSession.title}</h2>
              <p>{copy.firstSession.body}</p>
              <Link className="a-btn" href={copy.book.href} prefetch={false}>
                {copy.book.label}
              </Link>
            </div>
            <p className="a-credit">
              {close.caption}. {close.credit}. Shown darkened and cropped.
            </p>
          </section>

          <footer className="a-foot">
            <p className="a-mark">{copy.brand}</p>
            <div>
              <p>{copy.footer.independent}</p>
              <p>{copy.footer.noGuarantee}</p>
            </div>
            <Link className="a-link" href={copy.footer.photoCredits.href} prefetch={false}>
              {copy.footer.photoCredits.label}
            </Link>
          </footer>
          <Switcher current="cinematic" />
        </div>
      </main>
    </div>
  );
}

/** "We just went through it." → ["We just went", "through it."], the two rows of the title card. */
function splitTitle(title: string): [string, string] {
  const words = title.split(" ");
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}
