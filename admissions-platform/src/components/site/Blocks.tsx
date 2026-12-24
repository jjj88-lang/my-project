import type { ReactNode } from "react";
import type { Block, Tone } from "@/content/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { FaqJsonLd, FaqList } from "@/components/ui/Faq";
import { Section, SectionHead } from "@/components/ui/primitives";
import { PhotoScene } from "./PhotoScene";

/**
 * Renders the content blocks interior pages are authored in. Each kind has its own form, so a page of
 * several blocks changes pace as it goes and no two neighbours open the same way:
 *
 *   note              a statement in lamp, with one paragraph beside it
 *   prose             a title that holds in a side column while the passage is read; the first paragraph is a lead
 *   steps             a title in the side column, the numbered route beside it
 *   faq               a title in the side column, the questions beside it
 *   points, numbered  a title across the top, then full-width rows: a large numeral, the statement in headline type
 *   points, check     a title across the top, then statements side by side
 *   points, columns   three items or fewer are set large in headline type; more than three are a grid of small facts
 *
 * `scenes` opens a block on a wide shot instead (the block's title over a held photograph): give the block's
 * position in the list and a slug from the campus library. One a page is enough; `dict` supplies the credit line.
 */
export function Blocks({ blocks, scenes = {}, dict }: { blocks: readonly Block[]; scenes?: Record<number, string>; dict?: Dictionary }) {
  return (
    <>
      {blocks.map((b, i) => {
        const tone: Tone = b.tone ?? "paper";
        const key = `${b.kind}-${i}`;
        const headId = `b-${i}`;
        const photo = dict ? scenes[i] : undefined;
        const before: Tone = i > 0 ? (blocks[i - 1].tone ?? "paper") : "paper";

        if (b.kind === "note") {
          return (
            <Section key={key} tone={tone} className="!py-14 sm:!py-20">
              <div className="grid gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <h2 className="display text-5xl text-lamp">{b.title}</h2>
                <p className="max-w-[60ch] text-lg leading-relaxed text-ink/85">{b.body}</p>
              </div>
            </Section>
          );
        }

        /** A block opened on a wide shot: the title over the photograph, the rest on the ground below it. */
        const scene = (content: ReactNode, body?: string) => (
          <section key={key} aria-labelledby={headId} className={`${tone === "paper-2" ? "bg-paper-2" : "bg-paper"} text-ink`}>
            <PhotoScene photo={photo as string} dict={dict as Dictionary} from={before} to={tone}>
              <SectionHead id={headId} title={b.title} body={body} split onPhoto />
            </PhotoScene>
            <div className="container-x pb-20 pt-10 sm:pb-28">{content}</div>
          </section>
        );
        /** A title that holds in the side column while the longer column beside it scrolls. */
        const beside = (content: ReactNode, body?: string) => (
          <Section key={key} tone={tone} labelledBy={headId}>
            <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <SectionHead id={headId} title={b.title} body={body} size="sub" className="self-start lg:sticky lg:top-28" />
              {content}
            </div>
          </Section>
        );
        /** A title across the full width, the content under it. */
        const under = (content: ReactNode, body?: string) => (
          <Section key={key} tone={tone} labelledBy={headId}>
            <SectionHead id={headId} title={b.title} body={body} split />
            <div className="mt-14">{content}</div>
          </Section>
        );

        if (b.kind === "prose") {
          const passage = (
            <div className="max-w-[60ch] space-y-5 text-lg leading-relaxed text-ink/85 [&>p:first-child]:text-[1.4375rem] [&>p:first-child]:leading-[1.5] [&>p:first-child]:text-ink">
              {b.paragraphs.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
          );
          if (!photo) return beside(passage);
          // Under a wide shot the passage is set across the page: its first paragraph large on the left, the rest beside it.
          const [lead, ...rest] = b.paragraphs;
          return scene(
            <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <p className="max-w-[30ch] text-[1.75rem] font-[550] leading-[1.3] text-ink">{lead}</p>
              <div className="max-w-[60ch] space-y-5 text-lg leading-relaxed text-ink/85">
                {rest.map((p) => (
                  <p key={p.slice(0, 40)}>{p}</p>
                ))}
              </div>
            </div>,
          );
        }

        if (b.kind === "faq") {
          return (
            <Section key={key} tone={tone} labelledBy={headId}>
              <FaqJsonLd items={b.items} />
              <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <SectionHead id={headId} title={b.title} size="sub" className="self-start lg:sticky lg:top-28" />
                <FaqList items={b.items} />
              </div>
            </Section>
          );
        }

        if (b.kind === "steps") {
          // A route, in order: the number is the step, so it is set as a figure.
          const route = (
            <ol className="border-t border-line">
              {b.items.map((it, n) => (
                <li key={it.title} className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-5 gap-y-2 border-b border-line py-6 sm:grid-cols-[4rem_minmax(0,4fr)_minmax(0,7fr)] sm:gap-x-8 sm:py-7">
                  <span aria-hidden="true" className="display num text-5xl text-lamp">
                    {n + 1}
                  </span>
                  <div>
                    <h3 className="text-xl font-[650] leading-snug">{it.title}</h3>
                    {it.meta ? <p className="mt-1.5 text-sm font-semibold text-lamp">{it.meta}</p> : null}
                  </div>
                  <p className="col-span-2 max-w-[52ch] leading-relaxed text-muted sm:col-span-1">{it.body}</p>
                </li>
              ))}
            </ol>
          );
          return photo ? scene(route, b.body) : beside(route, b.body);
        }

        // points
        let list: ReactNode;
        if (b.style === "numbered") {
          // A short list of principles: each one is a line of headline type behind its numeral.
          list = (
            <ol className="border-t border-line">
              {b.items.map((it, n) => (
                <li key={it.title} className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-5 gap-y-3 border-b border-line py-7 lg:grid-cols-[5rem_minmax(0,5fr)_minmax(0,6fr)] lg:items-baseline lg:gap-x-10 lg:py-9">
                  <span aria-hidden="true" className="display num text-5xl text-lamp lg:text-6xl">
                    {n + 1}
                  </span>
                  <h3 className="display text-3xl sm:text-4xl">{it.title}</h3>
                  <p className="col-span-2 max-w-[52ch] text-lg leading-relaxed text-ink/85 lg:col-span-1">{it.body}</p>
                </li>
              ))}
            </ol>
          );
        } else if (b.style === "check") {
          list = (
            <ul className={`grid gap-x-12 md:grid-cols-2 ${b.items.length === 3 ? "lg:grid-cols-3" : ""}`}>
              {b.items.map((it) => (
                <li key={it.title} className="border-t border-line pb-9 pt-5">
                  <h3 className="text-2xl font-[650] leading-snug">{it.title}</h3>
                  <p className="mt-2.5 max-w-[52ch] leading-relaxed text-muted">{it.body}</p>
                </li>
              ))}
            </ul>
          );
        } else if (b.items.length <= 3) {
          // Three things or fewer carry the block, so each is set as a headline.
          list = (
            <ul className="grid gap-x-12 md:grid-cols-3">
              {b.items.map((it) => (
                <li key={it.title} className="border-t border-line pb-10 pt-6">
                  <h3 className="display text-4xl xl:text-5xl">{it.title}</h3>
                  <p className="mt-4 max-w-[40ch] text-lg leading-relaxed text-ink/85">{it.body}</p>
                </li>
              ))}
            </ul>
          );
        } else {
          // Many small facts: a grid to look something up in, each under its hairline.
          list = (
            <ul className="grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
              {b.items.map((it) => (
                <li key={it.title} className="border-t border-line pb-9 pt-5">
                  <h3 className="text-xl font-[650] leading-snug">{it.title}</h3>
                  <p className="mt-2 max-w-[52ch] leading-relaxed text-muted">{it.body}</p>
                </li>
              ))}
            </ul>
          );
        }
        return photo ? scene(list, b.body) : under(list, b.body);
      })}
    </>
  );
}
