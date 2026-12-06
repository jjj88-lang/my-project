import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "dark" | "light" | "ghost" | "ghost-dark";
type Size = "md" | "lg" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none whitespace-nowrap";
const variants: Record<Variant, string> = {
  primary: "bg-ember-600 text-white hover:bg-ember-700",
  dark: "bg-ink text-paper hover:bg-night-3",
  light: "bg-paper text-ink hover:bg-white",
  ghost: "border border-ink/25 text-ink hover:border-ink hover:bg-ink/[0.04]",
  "ghost-dark": "border border-white/30 text-white hover:border-white hover:bg-white/10",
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
      {arrow ? <Arrow /> : null}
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
    <svg aria-hidden="true" viewBox="0 0 16 16" className={`size-4 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

export function Check({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className={`size-4 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8.5l3.2 3.2L13 5" />
    </svg>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`eyebrow ${className}`}>{children}</p>;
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
  tone?: "paper" | "paper-2" | "night" | "card";
  className?: string;
  id?: string;
  labelledBy?: string;
}) {
  const tones = {
    paper: "bg-paper text-ink",
    "paper-2": "bg-paper-2 text-ink",
    card: "bg-card text-ink",
    night: "bg-night text-paper on-dark",
  } as const;
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${tones[tone]} py-20 sm:py-28 ${className}`}>
      <div className="container-x">{children}</div>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  body,
  id,
  dark = false,
  align = "left",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  id?: string;
  dark?: boolean;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={`reveal max-w-3xl ${align === "center" ? "mx-auto text-center" : ""} ${className}`}>
      {eyebrow ? <Eyebrow className={dark ? "text-ember" : "text-ember-700"}>{eyebrow}</Eyebrow> : null}
      <h2 id={id} className="display mt-4 text-[2.5rem] sm:text-6xl">
        {title}
      </h2>
      {body ? <p className={`mt-6 text-lg leading-relaxed ${dark ? "text-mist" : "text-muted"}`}>{body}</p> : null}
    </div>
  );
}

/** Small page header used by interior pages. */
export function PageHero({
  eyebrow,
  title,
  body,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="on-dark relative overflow-hidden bg-night text-paper">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-[28rem] rounded-full bg-ember/10 blur-3xl" />
      <div className="container-x relative pb-16 pt-16 sm:pb-24 sm:pt-24">
        {eyebrow ? <Eyebrow className="text-ember">{eyebrow}</Eyebrow> : null}
        <h1 className="display mt-5 max-w-4xl text-[2.75rem] sm:text-7xl">{title}</h1>
        {body ? <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">{body}</p> : null}
        {children ? <div className="mt-9 flex flex-wrap gap-3">{children}</div> : null}
      </div>
    </div>
  );
}

export function Tag({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "ember" | "leaf" | "dark" }) {
  const tones = {
    neutral: "border-line bg-paper-2 text-ink/80",
    ember: "border-ember/30 bg-ember/10 text-ember-700",
    leaf: "border-leaf/30 bg-leaf/10 text-leaf",
    dark: "border-white/20 bg-white/5 text-mist",
  } as const;
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

/** Replace {tokens} in a dictionary string. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in values ? String(values[k]) : `{${k}}`));
}
