import Image from "next/image";
import type { FounderRecord } from "@/data/founders";

/**
 * A founder photo, or — until an approved photo exists — a typographic
 * monogram. We never substitute stock or generated portraits.
 */
export function FounderPortrait({
  founder,
  pendingLabel,
  sizes = "(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw",
  preload = false,
  className = "",
}: {
  founder: FounderRecord;
  pendingLabel: string;
  sizes?: string;
  preload?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative aspect-[4/5] overflow-hidden rounded-panel bg-sage ${className}`}>
      {founder.photo ? (
        <Image
          src={founder.photo}
          alt={founder.name}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover transition-transform duration-500 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03]"
          style={{ objectPosition: founder.photoPosition }}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-sage text-pine-700">
          <span aria-hidden="true" className="display text-8xl !leading-none">
            {founder.initials}
          </span>
          <span className="mt-5 text-sm font-semibold text-pine-700">{pendingLabel}</span>
          <span className="sr-only">{founder.name}</span>
        </div>
      )}
    </div>
  );
}
