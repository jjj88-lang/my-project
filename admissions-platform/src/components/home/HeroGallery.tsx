"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export interface Slide {
  src: string;
  alt: string;
  name: string;
  place: string;
  credit: string;
  focus: string;
}

/**
 * Cross-fading campus photographs. Advances by itself only for visitors who allow motion, and
 * pauses while the pointer or keyboard focus is on it. Later photographs load one step ahead.
 */
export function HeroGallery({ slides, label, slideLabel, creditHref }: { slides: Slide[]; label: string; slideLabel: string; creditHref: string }) {
  const [active, setActive] = useState(0);
  const [reached, setReached] = useState(1);
  const [paused, setPaused] = useState(false);

  const go = (n: number) => {
    setActive(n);
    setReached((r) => Math.max(r, n + 1));
  };

  useEffect(() => {
    if (paused || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => {
      const next = (active + 1) % slides.length;
      setActive(next);
      setReached((r) => Math.max(r, next + 1));
    }, 6000);
    return () => window.clearTimeout(t);
  }, [active, paused, slides.length]);

  const current = slides[active];
  if (!current) return null;
  return (
    <figure onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-panel bg-sage lg:aspect-[6/7]">
        {slides.map((s, n) =>
          n <= reached ? (
            <Image
              key={s.src}
              src={s.src}
              alt={n === active ? s.alt : ""}
              aria-hidden={n === active ? undefined : true}
              fill
              sizes="(min-width: 1024px) 920px, 115vw"
              preload={n === 0}
              className={`object-cover transition-opacity duration-1000 ease-out ${n === active ? "kenburns opacity-100" : "opacity-0"}`}
              style={{ objectPosition: s.focus }}
            />
          ) : null,
        )}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/55 to-transparent sm:h-2/5 sm:from-black/70 sm:via-black/25" />
        <figcaption className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-1.5 p-4 text-white sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:p-6">
          <span aria-live="polite">
            <span className="display block text-xl sm:text-2xl">{current.name}</span>
            <span className="mt-0.5 block text-sm text-white/90">{current.place}</span>
          </span>
          {slides.length > 1 ? (
            <span role="group" aria-label={label} className="-ml-2 flex shrink-0 items-center sm:ml-0">
              {slides.map((s, n) => (
                <button
                  key={s.src}
                  type="button"
                  aria-label={slideLabel.replace("{n}", String(n + 1)).replace("{name}", s.name)}
                  aria-current={n === active ? "true" : undefined}
                  onClick={() => go(n)}
                  className="group/dot inline-flex size-7 items-center justify-center"
                >
                  <span className={`block h-2 rounded-full transition-[width,background-color] duration-200 ease-out ${n === active ? "w-5 bg-sun" : "w-2 bg-white/70 group-hover/dot:bg-white"}`} />
                </button>
              ))}
            </span>
          ) : null}
        </figcaption>
      </div>
      <p className="mt-2.5 text-right text-xs text-muted">
        <a href={creditHref} className="link-underline">
          {current.credit}
        </a>
      </p>
    </figure>
  );
}
