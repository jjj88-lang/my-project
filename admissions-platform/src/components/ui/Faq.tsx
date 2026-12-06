/** Accessible FAQ list built on native <details>, so it works without JavaScript. */
export function FaqList({ items, dark = false }: { items: readonly { q: string; a: string }[]; dark?: boolean }) {
  return (
    <div className={`divide-y ${dark ? "divide-white/15 border-y border-white/15" : "divide-line border-y border-line"}`}>
      {items.map((it) => (
        <details key={it.q} className="group">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left text-lg font-medium [&::-webkit-details-marker]:hidden">
            <span>{it.q}</span>
            <span aria-hidden="true" className={`mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full border transition-transform duration-300 group-open:rotate-45 ${dark ? "border-white/30" : "border-ink/25"}`}>
              <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M6 1.5v9M1.5 6h9" />
              </svg>
            </span>
          </summary>
          <p className={`max-w-3xl pb-6 leading-relaxed ${dark ? "text-mist" : "text-muted"}`}>{it.a}</p>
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
