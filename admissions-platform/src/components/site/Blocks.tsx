import type { Block, Tone } from "@/content/types";
import { FaqJsonLd, FaqList } from "@/components/ui/Faq";
import { Check, Eyebrow, Section, SectionHead } from "@/components/ui/primitives";

const pad = (n: number) => String(n).padStart(2, "0");

/** Renders the content blocks interior pages are authored in. Surfaces alternate unless a block sets its own tone. */
export function Blocks({ blocks }: { blocks: readonly Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        const tone: Tone = b.tone ?? "paper";
        const dark = tone === "night";
        const key = `${b.kind}-${i}`;
        const headId = `b-${i}`;

        if (b.kind === "note") {
          return (
            <Section key={key} tone={tone} className="!py-14">
              <div className={`reveal rounded-2xl border p-7 sm:p-10 ${dark ? "border-white/15 bg-white/[0.04]" : "border-line bg-card"}`}>
                <h2 className="display text-3xl sm:text-4xl">{b.title}</h2>
                <p className={`mt-4 max-w-3xl leading-relaxed ${dark ? "text-mist" : "text-muted"}`}>{b.body}</p>
              </div>
            </Section>
          );
        }

        if (b.kind === "prose") {
          return (
            <Section key={key} tone={tone} labelledBy={headId}>
              <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
                <SectionHead id={headId} eyebrow={b.eyebrow} title={b.title} dark={dark} />
                <div className={`reveal space-y-5 text-lg leading-relaxed ${dark ? "text-mist" : "text-ink/80"}`}>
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
                <SectionHead id={headId} eyebrow={b.eyebrow} title={b.title} dark={dark} />
                <div className="reveal">
                  <FaqList items={b.items} dark={dark} />
                </div>
              </div>
            </Section>
          );
        }

        if (b.kind === "steps") {
          return (
            <Section key={key} tone={tone} labelledBy={headId}>
              <SectionHead id={headId} eyebrow={b.eyebrow} title={b.title} body={b.body} dark={dark} />
              <ol className="mt-14 space-y-0">
                {b.items.map((it, n) => (
                  <li key={it.title} className={`reveal grid gap-x-10 gap-y-2 border-t py-7 sm:grid-cols-[4rem_14rem_1fr] ${dark ? "border-white/15" : "border-line"}`}>
                    <span className={`num text-sm ${dark ? "text-ember" : "text-ember-700"}`}>{pad(n + 1)}</span>
                    <div>
                      <h3 className="text-xl font-medium">{it.title}</h3>
                      {it.meta ? <p className={`mt-1 text-sm ${dark ? "text-mist" : "text-muted"}`}>{it.meta}</p> : null}
                    </div>
                    <p className={`max-w-2xl leading-relaxed ${dark ? "text-mist" : "text-muted"}`}>{it.body}</p>
                  </li>
                ))}
              </ol>
            </Section>
          );
        }

        // points
        return (
          <Section key={key} tone={tone} labelledBy={headId}>
            <SectionHead id={headId} eyebrow={b.eyebrow} title={b.title} body={b.body} dark={dark} />
            {b.style === "check" ? (
              <ul className="mt-12 grid gap-x-12 gap-y-8 md:grid-cols-2">
                {b.items.map((it) => (
                  <li key={it.title} className="reveal flex gap-4">
                    <span className={`mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full ${dark ? "bg-ember/20 text-ember" : "bg-ember/10 text-ember-700"}`}>
                      <Check className="size-3.5" />
                    </span>
                    <div>
                      <h3 className="text-lg font-medium">{it.title}</h3>
                      <p className={`mt-1.5 leading-relaxed ${dark ? "text-mist" : "text-muted"}`}>{it.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {b.items.map((it, n) => (
                  <li key={it.title} className={`reveal border-t pt-6 ${dark ? "border-white/20" : "border-ink/20"}`}>
                    {b.style === "numbered" ? <Eyebrow className={dark ? "text-ember" : "text-ember-700"}>{pad(n + 1)}</Eyebrow> : null}
                    <h3 className={`text-xl font-medium ${b.style === "numbered" ? "mt-3" : ""}`}>{it.title}</h3>
                    <p className={`mt-2.5 leading-relaxed ${dark ? "text-mist" : "text-muted"}`}>{it.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        );
      })}
    </>
  );
}
