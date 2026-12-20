import { brand } from "@/brand.config";

/**
 * The mark is a double trail blaze: two painted rectangles, the upper one stepped
 * to the side. On a marked trail that sign means "the path turns here", left by
 * someone who walked it before you.
 */
export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#1b4d3e" />
      <rect x="9" y="16.5" width="6" height="10" rx="1.6" fill="#ffffff" />
      <rect x="17" y="5.5" width="6" height="10" rx="1.6" fill="#f7b731" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="display text-[1.3rem] !leading-none">{brand.name}</span>{" "}
        <span className="mt-1 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted">{brand.descriptor}</span>
      </span>
    </span>
  );
}
