"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

export interface ContactPerson {
  name: string;
  phone: string;
  tel: string;
  email: string;
}

export function PhoneIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.2 3h2.6l1.3 3.4-1.7 1.2a9.5 9.5 0 0 0 6 6l1.2-1.7L17 13.2v2.6A1.6 1.6 0 0 1 15.3 17 12.5 12.5 0 0 1 3 4.7 1.6 1.6 0 0 1 4.2 3Z" />
    </svg>
  );
}

export function MailIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.5" y="4.5" width="15" height="11" rx="2.2" />
      <path d="m3.5 6.5 6.5 4.7 6.5-4.7" />
    </svg>
  );
}

/** One founder's phone number and email address as links. */
export function ContactLines({ person, callLabel, emailLabel, className = "" }: { person: ContactPerson; callLabel: string; emailLabel: string; className?: string }) {
  return (
    <div className={`flex flex-col text-[0.95rem] ${className}`}>
      <a href={`tel:${person.tel}`} className="inline-flex min-h-11 items-center gap-2.5 hover:text-lamp sm:min-h-8">
        <PhoneIcon className="size-4 text-lamp" />
        <span className="sr-only">
          {callLabel} {person.name}:
        </span>
        <span className="num">{person.phone}</span>
      </a>
      <a href={`mailto:${person.email}`} className="inline-flex min-h-11 items-center gap-2.5 break-all hover:text-lamp sm:min-h-8">
        <MailIcon className="size-4 text-lamp" />
        <span className="sr-only">
          {emailLabel} {person.name}:
        </span>
        {person.email}
      </a>
    </div>
  );
}

/** Header control that opens the founders' phone numbers and email addresses. */
export function ContactMenu({
  people,
  labels,
  links,
}: {
  people: ContactPerson[];
  labels: { open: string; title: string; body: string; call: string; email: string; form: string; book: string };
  links: { contact: string; book: string };
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        wrap.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="press inline-flex min-h-10 items-center gap-2 rounded-card border border-ink/30 px-3.5 text-sm font-[650] text-ink hover:border-ink"
      >
        <PhoneIcon className="size-4 text-lamp" />
        {labels.open}
      </button>
      <div
        id={id}
        hidden={!open}
        className="fade-up absolute right-0 top-[calc(100%+0.6rem)] z-50 w-[21rem] origin-top-right rounded-card bg-card p-5 text-ink shadow-[var(--shadow-lift)]"
      >
        <p className="display text-2xl">{labels.title}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{labels.body}</p>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {people.map((p) => (
            <li key={p.email} className="py-3.5">
              <p className="text-sm font-semibold">{p.name}</p>
              <ContactLines person={p} callLabel={labels.call} emailLabel={labels.email} className="mt-1.5" />
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={links.book} onClick={() => setOpen(false)} className="press inline-flex min-h-10 flex-1 items-center justify-center rounded-card border border-ink bg-ink px-4 text-sm font-[650] text-paper hover:border-lamp hover:bg-lamp">
            {labels.book}
          </Link>
          <Link href={links.contact} onClick={() => setOpen(false)} className="press inline-flex min-h-10 items-center justify-center rounded-card border border-ink/30 px-4 text-sm font-[650] hover:border-ink">
            {labels.form}
          </Link>
        </div>
      </div>
    </div>
  );
}
