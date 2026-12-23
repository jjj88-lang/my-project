import Image from "next/image";
import type { FounderRecord } from "@/data/founders";

/**
 * A founder's photograph. Until a founder supplies one, the frame holds their published score in
 * title-card type instead: never a placeholder face, and never a stock or generated portrait.
 */
export function FounderPortrait({
  founder,
  sizes = "(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw",
  preload = false,
  className = "",
}: {
  founder: FounderRecord;
  /** Kept for call sites; the frame no longer prints a "photo coming soon" line. */
  pendingLabel?: string;
  sizes?: string;
  /** The first portrait on a page: loaded at once and ahead of the scripts. */
  preload?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative aspect-[4/5] overflow-hidden bg-card [container-type:inline-size] ${className}`}>
      {founder.photo ? (
        <Image src={founder.photo} alt={founder.name} fill sizes={sizes} loading={preload ? "eager" : "lazy"} fetchPriority={preload ? "high" : "auto"} className="portrait object-cover" style={{ objectPosition: founder.photoPosition }} />
      ) : (
        <div className="flex h-full w-full flex-col justify-end p-[7cqw]">
          <span className="sr-only">{founder.name}</span>
          {/* Sized from the frame, so it holds from a thumbnail to a full portrait. */}
          <span aria-hidden="true" className="font-[family-name:var(--font-display)] font-extrabold uppercase leading-[0.8] text-lamp">
            <span className="block text-[15cqw]">{founder.score.label}</span>
            <span className="mt-[2cqw] block text-[42cqw]">{founder.score.value}</span>
          </span>
        </div>
      )}
    </div>
  );
}
