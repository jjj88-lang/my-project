import Image from "next/image";
import type { FounderRecord } from "@/data/founders";

/**
 * A founder photo, or — until an approved photo exists — a typographic
 * monogram. We never substitute stock or generated portraits.
 */
export function FounderPortrait({
  founder,
  pendingLabel,
  sizes = "(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw",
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
    <div className={`group relative aspect-[4/5] overflow-hidden rounded-2xl bg-night ${className}`}>
      {founder.photo ? (
        <Image
          src={founder.photo}
          alt={founder.name}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover grayscale-[0.85] contrast-[1.05] transition-[filter,transform] duration-700 ease-out group-hover:scale-[1.02] group-hover:grayscale-0"
          style={{ objectPosition: founder.photoPosition }}
        />
      ) : (
        <div className="on-dark flex h-full w-full flex-col items-center justify-center text-paper">
          <svg aria-hidden="true" viewBox="0 0 200 200" className="absolute inset-0 h-full w-full opacity-40">
            <circle cx="100" cy="92" r="86" fill="none" stroke="#e9ecf5" strokeOpacity="0.18" />
            <circle cx="100" cy="92" r="54" fill="none" stroke="#e9ecf5" strokeOpacity="0.25" strokeDasharray="1 5" />
            <circle cx="151" cy="60" r="5" fill="#e4572e" />
          </svg>
          <span aria-hidden="true" className="font-[family-name:var(--font-instrument)] text-8xl leading-none">
            {founder.initials}
          </span>
          <span className="eyebrow mt-5 text-mist">{pendingLabel}</span>
          <span className="sr-only">{founder.name}</span>
        </div>
      )}
    </div>
  );
}
