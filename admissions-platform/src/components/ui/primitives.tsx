import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "accent" | "dark" | "light" | "ghost" | "ghost-dark";
type Size = "md" | "lg" | "sm";

const base =
  "group/btn inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,color,border-color,transform,box-shadow] duration-200 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none whitespace-nowrap";
const variants: Record<Variant, string> = {
  primary: "bg-pine-600 text-white hover:bg-pine-700",
  /** The one action we most want a visitor to take: booking the complimentary first session. */
  accent: "bg-sun text-ink shadow-[0_8px_24px_-10px_rgba(233,165,22,0.9)] hover:bg-sun-600",
  dark: "bg-ink text-white hover:bg-forest",
  light: "bg-white text-ink hover:bg-paper-2",
  ghost: "border border-ink/15 bg-white text-ink hover:border-ink/40",
  "ghost-dark": "border border-white/35 text-white hover:border-white hover:bg-white/10",
};
const sizes: Record<Size, string> = {
  sm: "min-h-9 px-4 text-sm",
  md: "min-h-11 px-5 text-[0.95rem]",
  lg: "min-h-13 px-7 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  arrow = false,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size; arrow?: boolean }) {
  return (
    <Link className={buttonClass(variant, size, className)} {...props}>
      {children}
      {arrow ? <Arrow className="transition-transform duration-200 group-hover/btn:translate-x-0.5" /> : null}
    </Link>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return (
    <button className={buttonClass(variant, size, className)} {...props}>
      {children}
    </button>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className={`size-4 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

export function Check({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className={`size-4 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8.5l3.2 3.2L13 5" />
    </svg>
  );
}

/** Section kicker: a small painted trail blaze followed by a short label. */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`kicker ${className}`}>{children}</p>;
}

/** Section wrapper with consistent vertical rhythm. `tone` switches the surface. */
export function Section({
  children,
  tone = "paper",
  className = "",
  id,
  labelledBy,
}: {
  children: ReactNode;
  tone?: "paper" | "paper-2" | "sage" | "card";
  className?: string;
  id?: string;
  labelledBy?: string;
}) {
  const tones = {
    paper: "bg-paper text-ink",
    "paper-2": "bg-paper-2 text-ink",
    sage: "bg-sage text-ink",
    card: "bg-card text-ink",
  } as const;
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${tones[tone]} py-18 sm:py-24 ${className}`}>
      <div className="container-x">{children}</div>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  body,
  id,
  align = "left",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  id?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={`reveal max-w-3xl ${align === "center" ? "mx-auto text-center" : ""} ${className}`}>
      {eyebrow ? <Eyebrow className="text-pine-700">{eyebrow}</Eyebrow> : null}
      <h2 id={id} className="display mt-4 text-[2.1rem] sm:text-5xl">
        {title}
      </h2>
      {body ? <p className="mt-5 text-lg leading-relaxed text-muted">{body}</p> : null}
    </div>
  );
}

/**
 * Header used by interior pages: light, with an optional campus photograph on the right.
 * `media` is rendered inside a rounded frame; pass a next/image with `fill`.
 */
export function PageHero({
  eyebrow,
  title,
  body,
  children,
  media,
}: {
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  children?: ReactNode;
  media?: ReactNode;
}) {
  return (
    <div className="relative overflow-hidden border-b border-line bg-paper-2">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-40 size-[34rem] rounded-full bg-sage blur-3xl" />
      <div className={`container-x relative py-14 sm:py-20 ${media ? "grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14" : ""}`}>
        <div>
          {eyebrow ? <Eyebrow className="text-pine-700">{eyebrow}</Eyebrow> : null}
          <h1 className="display mt-5 max-w-4xl text-[2.5rem] sm:text-6xl">{title}</h1>
          {body ? <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{body}</p> : null}
          {children ? <div className="mt-8 flex flex-wrap gap-3">{children}</div> : null}
        </div>
        {media ? <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-sage shadow-[var(--shadow-lift)]">{media}</div> : null}
      </div>
    </div>
  );
}

export function Tag({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" | "leaf" | "dark" | "pine" }) {
  const tones = {
    neutral: "border-line bg-paper-2 text-ink/80",
    accent: "border-sun-600/50 bg-sun-100 text-ink",
    pine: "border-pine-600/20 bg-pine-50 text-pine-700",
    leaf: "border-leaf/30 bg-leaf/10 text-leaf",
    dark: "border-white/25 bg-white/10 text-white",
  } as const;
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

/** Replace {tokens} in a dictionary string. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in values ? String(values[k]) : `{${k}}`));
}
