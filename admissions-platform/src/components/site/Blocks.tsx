import type { Block, Tone } from "@/content/types";
import { FaqJsonLd, FaqList } from "@/components/ui/Faq";
import { Section, SectionHead } from "@/components/ui/primitives";

/**
 * Renders the content blocks interior pages are authored in. Each kind has its own form, so a page
 * of several blocks changes pace as it goes: a statement, a two-column passage, a numbered route, a ledger.
 */
export function Blocks({ blocks }: { blocks: readonly Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        const tone: Tone = b.tone ?? "paper";
        const key = `${b.kind}-${i}`;
        const headId = `b-${i}`;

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

        if (b.kind === "prose") {
          return (
            <Section key={key} tone={tone} labelledBy={headId}>
              <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                <SectionHead id={headId} title={b.title} size="sub" className="self-start lg:sticky lg:top-28" />
                <div className="max-w-[60ch] space-y-5 text-lg leading-relaxed text-ink/85">
                  {b.paragraphs.map((p) => (
                    <p key={p.slice(0, 40)}>{p}</p>
                  ))}
                </div>
              </div>
            </Section>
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
          return (
            <Section key={key} tone={tone} labelledBy={headId}>
              <SectionHead id={headId} title={b.title} body={b.body} split />
              {/* A route, in order: the number is the step, so it is set as a figure. */}
              <ol className="mt-14 border-t border-line">
                {b.items.map((it, n) => (
                  <li key={it.title} className="grid gap-x-10 gap-y-2 border-b border-line py-7 sm:grid-cols-[5rem_minmax(0,5fr)_minmax(0,7fr)] sm:py-9">
                    <span aria-hidden="true" className="display num text-5xl text-lamp">
                      {n + 1}
                    </span>
                    <div>
                      <h3 className="text-xl font-[650] leading-snug sm:text-2xl">{it.title}</h3>
                      {it.meta ? <p className="mt-1.5 text-sm font-semibold text-lamp">{it.meta}</p> : null}
                    </div>
                    <p className="max-w-[60ch] leading-relaxed text-muted">{it.body}</p>
                  </li>
                ))}
              </ol>
            </Section>
          );
        }

        // points: a ledger of statements under hairlines. Numbered lists keep their figure; the rest need no icon.
        return (
          <Section key={key} tone={tone} labelledBy={headId}>
            <SectionHead id={headId} title={b.title} body={b.body} split />
            <ul className={`mt-14 grid gap-x-12 ${b.style === "check" ? "md:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
              {b.items.map((it, n) => (
                <li key={it.title} className="border-t border-line pb-9 pt-5">
                  {b.style === "numbered" ? (
                    <span aria-hidden="true" className="display num mb-3 block text-4xl text-lamp">
                      {n + 1}
                    </span>
                  ) : null}
                  <h3 className="text-xl font-[650] leading-snug">{it.title}</h3>
                  <p className="mt-2 max-w-[52ch] leading-relaxed text-muted">{it.body}</p>
                </li>
              ))}
            </ul>
          </Section>
        );
      })}
    </>
  );
}
