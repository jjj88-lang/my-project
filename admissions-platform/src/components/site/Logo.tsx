import { brand } from "@/brand.config";

/**
 * Wordmark + mark. The mark is two orbits and one near, ember-coloured star:
 * "Proxima" means nearest, and Proxima Centauri (a small red star) is the
 * closest star to our own.
 */
export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none">
      <circle cx="16" cy="16" r="13.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
      <circle cx="16" cy="16" r="7.5" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1" />
      <circle cx="16" cy="16" r="1.6" fill="currentColor" />
      <circle cx="21.3" cy="10.7" r="3.1" fill="#e4572e" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="font-[family-name:var(--font-instrument)] text-[1.65rem] leading-none tracking-tight">{brand.name}</span>
    </span>
  );
}
