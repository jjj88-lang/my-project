import { Fragment } from "react";
import Link from "next/link";
import { directions, type DirectionSlug } from "./content";

/** Names the study on screen and links to the other two. Sits under the page, out of the design. */
export function Switcher({ current }: { current?: DirectionSlug }) {
  return (
    <nav className="dx-switch" aria-label="Design directions">
      <p>Design preview. Not the live site.</p>
      <Link href="/directions" prefetch={false}>
        All three
      </Link>
      {directions.map((d) => (
        <Link key={d.slug} href={`/directions/${d.slug}`} prefetch={false} aria-current={d.slug === current ? "page" : undefined}>
          {d.letter}. {d.name}
        </Link>
      ))}
    </nav>
  );
}

/** Split a headline into words so each can rise on its own; the sentence stays intact for screen readers. */
export function Words({ text, className }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className={className} style={{ "--n": i } as React.CSSProperties}>
            <span>{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
