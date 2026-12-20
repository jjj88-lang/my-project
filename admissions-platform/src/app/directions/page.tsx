import type { Metadata } from "next";
import Link from "next/link";
import { directions } from "./content";
import "./index.css";

export const metadata: Metadata = { title: "Three homepage directions" };

/** A plain list of the three studies. Scaffolding for the founders, not a design. */
export default function DirectionsIndex() {
  return (
    <main className="dx-index">
      <h1>Three homepage directions</h1>
      <p>
        Each one shows the top of the homepage and the section after it, built three different ways. The words, scores and photographs are the same ones
        the live site uses. English only; nothing here is linked from the site or deployed.
      </p>
      <ol>
        {directions.map((d) => (
          <li key={d.slug}>
            <Link href={`/directions/${d.slug}`} prefetch={false}>
              <span>
                {d.letter}. {d.name}
              </span>
              {d.line}
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
