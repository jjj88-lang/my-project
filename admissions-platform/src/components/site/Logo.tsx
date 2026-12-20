import { brand } from "@/brand.config";

/**
 * The mark is a double trail blaze: two painted rectangles, the upper one stepped
 * to the side. On a marked trail that sign means "the path turns here", left by
 * someone who walked it before you. It is used small (the browser tab, the sign-in pages);
 * across the site the name itself, set in title-card capitals, is the logo.
 */
export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="2" fill="#11161e" />
      <rect x="9" y="16.5" width="6" height="10" rx="0.6" fill="#efe9dd" />
      <rect x="17" y="5.5" width="6" height="10" rx="0.6" fill="#f1b869" />
    </svg>
  );
}

/** The wordmark. `stack` sets the two words on two lines where the bar across the top is narrow. */
export function Logo({ className = "", stack = false }: { className?: string; stack?: boolean }) {
  return (
    <span className={`inline-block font-[family-name:var(--font-display)] text-[1.5rem] font-bold uppercase leading-[0.92] tracking-[0.06em] ${className}`}>
      {brand.name} <span className={stack ? "block sm:inline" : ""}>{brand.descriptor}</span>
    </span>
  );
}
