import type { Block, Tone } from "@/content/types";
import { FaqJsonLd, FaqList } from "@/components/ui/Faq";
import { Check, Section, SectionHead } from "@/components/ui/primitives";

/** Renders the content blocks interior pages are authored in. Surfaces alternate unless a block sets its own tone. */
export function Blocks({ blocks }: { blocks: readonly Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        const tone: Tone = b.tone ?? "paper";
        // Cards sit on the page surface, so they take the opposite surface for contrast.
        const card = tone === "paper" ? "border border-line bg-paper-2" : "border border-line bg-white";
        const key = `${b.kind}-${i}`;
        const headId = `b-${i}`;

        if (b.kind === "note") {
          return (
            <Section key={key} tone={tone} className="!py-12">
              <div className="reveal rounded-[1.75rem] bg-sage p-7 sm:p-10">
                <h2 className="display text-2xl sm:text-3xl">{b.title}</h2>
                <p className="mt-4 max-w-3xl leading-relaxed text-ink/80">{b.body}</p>
              </div>
            </Section>
          );
        }

        if (b.kind === "prose") {
          return (
            <Section key={key} tone={tone} labelledBy={headId}>
              <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
                <SectionHead id={headId} eyebrow={b.eyebrow} title={b.title} />
                <div className="reveal space-y-5 text-lg leading-relaxed text-ink/80">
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
              <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
                <SectionHead id={headId} eyebrow={b.eyebrow} title={b.title} />
                <div className="reveal">
                  <FaqList items={b.items} />
                </div>
              </div>
            </Section>
          );
        }

        if (b.kind === "steps") {
          return (
            <Section key={key} tone={tone} labelledBy={headId}>
              <SectionHead id={headId} eyebrow={b.eyebrow} title={b.title} body={b.body} />
              <ol className="mt-12">
                {b.items.map((it, n) => (
                  <li key={it.title} className="reveal relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-5 pb-8 last:pb-0 sm:gap-x-7">
                    {/* The trail between one step and the next. */}
                    {n < b.items.length - 1 ? <span aria-hidden="true" className="trail-v absolute bottom-0 left-[1.2rem] top-11" /> : null}
                    <span className="num relative z-10 inline-flex size-10 items-center justify-center rounded-full bg-pine-600 font-semibold text-white">{n + 1}</span>
                    <div className={`rounded-3xl p-6 sm:p-7 ${card}`}>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                        <h3 className="text-xl font-semibold">{it.title}</h3>
                        {it.meta ? <p className="text-sm font-semibold text-pine-700">{it.meta}</p> : null}
                      </div>
                      <p className="mt-2.5 max-w-3xl leading-relaxed text-muted">{it.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Section>
          );
        }

        // points
        return (
          <Section key={key} tone={tone} labelledBy={headId}>
            <SectionHead id={headId} eyebrow={b.eyebrow} title={b.title} body={b.body} />
            <ul className={`mt-12 grid gap-4 ${b.style === "check" ? "md:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
              {b.items.map((it, n) => (
                <li key={it.title} className={`reveal rounded-3xl p-6 sm:p-7 ${card}`}>
                  {b.style === "check" ? (
                    <span className="inline-flex size-9 items-center justify-center rounded-full bg-pine-600 text-white">
                      <Check className="size-4" />
                    </span>
                  ) : b.style === "numbered" ? (
                    <span className="num inline-flex size-9 items-center justify-center rounded-full bg-sun font-semibold text-ink">{n + 1}</span>
                  ) : (
                    <span aria-hidden="true" className="block h-5 w-2 rounded-[2px] bg-sun" />
                  )}
                  <h3 className="mt-4 text-xl font-semibold">{it.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{it.body}</p>
                </li>
              ))}
            </ul>
          </Section>
        );
      })}
    </>
  );
}
