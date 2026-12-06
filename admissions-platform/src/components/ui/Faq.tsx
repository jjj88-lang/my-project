/** Accessible FAQ list built on native <details>, so it works without JavaScript. */
export function FaqList({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <div className="space-y-3">
      {items.map((it) => (
        <details key={it.q} className="group rounded-2xl border border-line bg-white px-5 transition-colors open:border-pine-600/30 open:bg-pine-50/60 hover:border-ink/25 sm:px-6">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left text-[1.05rem] font-semibold [&::-webkit-details-marker]:hidden">
            <span>{it.q}</span>
            <span aria-hidden="true" className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-paper-2 text-pine-700 transition-[transform,background-color] duration-300 group-open:rotate-45 group-open:bg-sun group-open:text-ink">
              <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M6 1.5v9M1.5 6h9" />
              </svg>
            </span>
          </summary>
          <p className="max-w-3xl pb-6 leading-relaxed text-muted">{it.a}</p>
        </details>
      ))}
    </div>
  );
}

/** schema.org FAQPage data for search engines; content mirrors what is visible on the page. */
export function FaqJsonLd({ items }: { items: readonly { q: string; a: string }[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
