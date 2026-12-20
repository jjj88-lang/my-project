"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useSignedIn } from "@/lib/use-signed-in";
import { ContactLines, type ContactPerson } from "./ContactMenu";

export interface NavItem {
  href: string;
  label: string;
}

/** Full-screen mobile menu built on the native <dialog> element (focus trap and Escape come for free). */
export function MobileNav({
  items,
  secondary,
  account,
  cta,
  home,
  brandName,
  labels,
  contact,
  footer,
}: {
  items: NavItem[];
  secondary: NavItem[];
  account: { signIn: NavItem; dashboard: NavItem };
  cta: NavItem;
  home: NavItem;
  /** Passed in as a plain string: this component also runs in the offline preview, which has no environment. */
  brandName: string;
  labels: { menu: string; close: string };
  contact: { title: string; people: ContactPerson[]; call: string; email: string };
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  // Remember which page the menu was opened on: arriving at a different page closes it without an effect.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (next: boolean) => setOpenAt(next ? pathname : null);
  const signedIn = useSignedIn();
  const more = [...secondary, signedIn ? account.dashboard : account.signIn];

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const square = "press inline-flex size-11 items-center justify-center rounded-card border border-ink/30 text-ink hover:border-ink";

  return (
    <div className="xl:hidden">
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} className={square}>
        <span className="sr-only">{labels.menu}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M3 6.5h14M3 13.5h14" />
        </svg>
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        aria-label={labels.menu}
        className="menu-sheet m-0 h-dvh max-h-none w-screen max-w-none bg-paper p-0 text-ink backdrop:bg-black/60"
      >
        <div className="flex h-full flex-col overflow-y-auto px-[var(--pad)] pb-10">
          <div className="flex h-[var(--bar)] shrink-0 items-center justify-between gap-4">
            <Link href={home.href} className="font-[family-name:var(--font-display)] text-[1.5rem] font-bold uppercase leading-none tracking-[0.06em]">
              {brandName}
              <span className="sr-only">: {home.label}</span>
            </Link>
            <button type="button" onClick={() => setOpen(false)} className={square}>
              <span className="sr-only">{labels.close}</span>
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          </div>
          {/* The one action first, where a thumb can reach it without scrolling. */}
          <Link href={cta.href} className="press mt-4 flex min-h-[3.375rem] items-center justify-center rounded-card border border-ink bg-ink px-6 text-center text-base font-[650] text-paper">
            {cta.label}
          </Link>
          <nav className="mt-7 flex flex-col border-t border-line">
            {items.map((it) => (
              <Link key={it.href} href={it.href} aria-current={pathname === it.href ? "page" : undefined} className="display border-b border-line py-3 text-4xl aria-[current=page]:text-lamp">
                {it.label}
              </Link>
            ))}
          </nav>
          <nav className="mt-6 grid grid-cols-2 gap-x-4 text-base text-muted">
            {more.map((it) => (
              <Link key={it.href} href={it.href} className="flex min-h-11 items-center hover:text-ink">
                {it.label}
              </Link>
            ))}
          </nav>
          <section aria-label={contact.title} className="mt-7 border-t border-line pt-6">
            <h2 className="kicker">{contact.title}</h2>
            <ul className="mt-4 grid gap-5 sm:grid-cols-3">
              {contact.people.map((p) => (
                <li key={p.email}>
                  <p className="font-semibold">{p.name}</p>
                  <ContactLines person={p} callLabel={contact.call} emailLabel={contact.email} className="mt-1" />
                </li>
              ))}
            </ul>
          </section>
          {footer ? <div className="mt-auto flex justify-center pt-10">{footer}</div> : null}
        </div>
      </dialog>
    </div>
  );
}
