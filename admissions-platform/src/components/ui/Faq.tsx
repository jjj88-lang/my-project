/** Accessible FAQ list built on native <details>, so it works without JavaScript. */
export function FaqList({ items, openFirst = false }: { items: readonly { q: string; a: string }[]; openFirst?: boolean }) {
  return (
    <div className="border-t border-line">
      {items.map((it, i) => (
        <details key={it.q} open={openFirst && i === 0} className="faq-item group border-b border-line">
          <summary className="flex min-h-14 cursor-pointer list-none items-start justify-between gap-6 py-5 text-left text-[1.125rem] font-[650] leading-snug transition-colors duration-200 hover:text-lamp [&::-webkit-details-marker]:hidden">
            <span>{it.q}</span>
            <span aria-hidden="true" className="mt-1 inline-flex size-5 shrink-0 items-center justify-center text-lamp transition-transform duration-200 ease-out group-open:rotate-45">
              <svg viewBox="0 0 12 12" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                <path d="M6 1.5v9M1.5 6h9" />
              </svg>
            </span>
          </summary>
          <p className="max-w-[60ch] pb-7 pr-8 leading-relaxed text-muted">{it.a}</p>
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
