import Link from "next/link";
import { Fragment, type CSSProperties, type ComponentProps, type ReactNode } from "react";

type Variant = "primary" | "accent" | "dark" | "light" | "ghost" | "ghost-dark";
type Size = "md" | "lg" | "sm";

/**
 * Buttons are plates with cut corners. A page has one solid plate, its main action: booking the first
 * session on public pages (`accent`), the submit on a form (`primary`). Everything else is an outline.
 */
const base =
  "group/btn press inline-flex items-center justify-center gap-2 rounded-card border font-[650] leading-tight disabled:opacity-55 disabled:pointer-events-none whitespace-nowrap";
const plate = "border-ink bg-ink text-paper hover:border-lamp hover:bg-lamp";
const variants: Record<Variant, string> = {
  primary: plate,
  accent: plate,
  dark: plate,
  /** On a plate of bone (a featured card): the button turns to night. */
  light: "border-paper bg-paper text-ink hover:bg-card",
  ghost: "border-ink/30 text-ink hover:border-ink",
  /** Over a photograph. */
  "ghost-dark": "border-ink/55 bg-paper/35 text-ink hover:border-ink hover:bg-ink hover:text-paper",
};
const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-12 px-5 text-[0.9375rem]",
  lg: "min-h-[3.375rem] px-7 text-base",
};

/** A choice among a few: the chosen one is a plate of bone, the others outlines. 44px tall, for thumbs. */
export function chipClass(on: boolean, extra = "") {
  return `press inline-flex min-h-11 items-center justify-center rounded-card border px-4 text-sm font-[650] leading-tight ${on ? "border-ink bg-ink text-paper" : "border-ink/25 text-ink/80 hover:border-ink hover:text-ink"} ${extra}`;
}

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  // Kept so call sites read the same; a plate does not carry an arrow.
  arrow: _arrow = false,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size; arrow?: boolean }) {
  void _arrow;
  return (
    <Link className={buttonClass(variant, size, className)} {...props}>
      {children}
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

/** The mark for a link that leaves the site. Drawn, never typed as a "↗" character. */
export function Out({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" className={`size-3 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 8.5l5-5M4.5 3.5h4v4" />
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

/** A short lamp-coloured line. Use it only where it says something the heading beside it does not. */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`kicker ${className}`}>{children}</p>;
}

/**
 * A headline whose words rise into place when the page opens, each behind its own mask, like a title card.
 * The sentence stays one run of text for screen readers and for search.
 */
export function Rise({ text, from = 0 }: { text: string; from?: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="rise-word" style={{ "--n": from + i } as CSSProperties}>
            <span>{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/** Section wrapper with consistent vertical rhythm, opened by a hairline. `tone` lifts the ground a shade. */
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
    paper: "bg-paper",
    "paper-2": "bg-paper-2",
    sage: "bg-paper-2",
    card: "bg-paper",
  } as const;
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${tones[tone]} border-t border-line py-20 text-ink sm:py-28 ${className}`}>
      <div className="container-x">{children}</div>
    </section>
  );
}

/**
 * A section's title and, optionally, a paragraph. `split` sets them side by side across the full width,
 * title left and paragraph low on the right; `size="sub"` is for a title that sits in a narrow column.
 * Not every section should open this way: a page of them reads as one template. See PhotoScene and `.bone`.
 */
export function SectionHead({
  title,
  body,
  id,
  align = "left",
  split = false,
  size = "section",
  onPhoto = false,
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  id?: string;
  align?: "left" | "center";
  split?: boolean;
  size?: "section" | "sub";
  /** Set over a photograph: the paragraph takes the brighter text colour so it holds against the picture. */
  onPhoto?: boolean;
  className?: string;
}) {
  const heading = (
    <h2 id={id} className={`display ${size === "section" ? "t-section" : "text-5xl"} max-w-[13em]`}>
      <span className="rise-in">
        <span>{title}</span>
      </span>
    </h2>
  );
  const text = body ? <p className={`max-w-[52ch] text-lg leading-relaxed ${onPhoto ? "text-ink/90" : "text-muted"} ${align === "center" ? "mx-auto" : ""}`}>{body}</p> : null;
  if (split) {
    return (
      <div className={`grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end ${className}`}>
        {heading}
        {text}
      </div>
    );
  }
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} ${className}`}>
      {heading}
      {text ? <div className="mt-6">{text}</div> : null}
    </div>
  );
}

/** A campus photograph for a page header: the picture, and the line that names and credits it. */
export interface HeroMedia {
  image: ReactNode;
  credit: string;
}

/**
 * Header used by interior pages. The title is set like the homepage title card; with a photograph, the
 * picture is held dark behind it and runs up under the bar across the top.
 */
export function PageHero({
  title,
  body,
  children,
  media,
}: {
  eyebrow?: string;
  title: ReactNode;
  body?: ReactNode;
  children?: ReactNode;
  media?: HeroMedia;
}) {
  return (
    <div className={`relative isolate -mt-[var(--bar)] overflow-clip ${media ? "flex min-h-[min(76svh,42rem)] flex-col justify-end" : ""}`}>
      {media ? (
        <>
          <div className="absolute inset-0 -z-20">{media.image}</div>
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(9_12_17/0.62)_0%,rgb(9_12_17/0)_26%),linear-gradient(180deg,rgb(9_12_17/0)_24%,rgb(9_12_17/0.78)_70%,#090c11_100%),linear-gradient(rgb(13_27_56/0.32),rgb(13_27_56/0.32))]" />
        </>
      ) : null}
      <div className={`container-x pb-12 sm:pb-16 ${media ? "pt-[calc(var(--bar)+6rem)]" : "pt-[calc(var(--bar)+3.5rem)] sm:pt-[calc(var(--bar)+5.5rem)]"}`}>
        <h1 className="display t-title max-w-[11em]">{typeof title === "string" ? <Rise text={title} /> : title}</h1>
        {body || children ? (
          <div className="mt-8 grid gap-x-16 gap-y-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
            {body ? <p className="max-w-[52ch] text-lg leading-relaxed text-ink/85">{body}</p> : <span />}
            {children ? <div className="flex flex-wrap gap-3 lg:justify-end">{children}</div> : null}
          </div>
        ) : null}
        {media ? <p className="mt-8 max-w-[72ch] text-[0.6875rem] leading-snug text-ink/70">{media.credit}</p> : null}
      </div>
    </div>
  );
}

export function Tag({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" | "leaf" | "dark" | "pine" }) {
  const tones = {
    neutral: "border-line text-muted",
    accent: "border-lamp/50 text-lamp",
    pine: "border-lamp/50 text-lamp",
    leaf: "border-leaf/40 text-leaf",
    /** On a plate of bone. */
    dark: "border-paper/35 text-paper",
  } as const;
  return <span className={`inline-flex items-center rounded-card border px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

/** Replace {tokens} in a dictionary string. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in values ? String(values[k]) : `{${k}}`));
}
