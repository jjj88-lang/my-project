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
  labels,
  contact,
  footer,
}: {
  items: NavItem[];
  secondary: NavItem[];
  account: { signIn: NavItem; dashboard: NavItem };
  cta: NavItem;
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

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex size-11 items-center justify-center rounded-full border border-ink/15 bg-white text-ink"
      >
        <span className="sr-only">{labels.menu}</span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M3 6.5h14M3 13.5h14" />
        </svg>
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        aria-label={labels.menu}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-white p-0 text-ink backdrop:bg-black/40"
      >
        <div className="flex h-full flex-col overflow-y-auto px-5 pb-8 pt-4">
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-ink/15"
            >
              <span className="sr-only">{labels.close}</span>
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          </div>
          <nav className="mt-6 flex flex-col">
            {items.map((it) => (
              <Link key={it.href} href={it.href} className="display border-b border-line py-3.5 text-[1.7rem]">
                {it.label}
              </Link>
            ))}
          </nav>
          <nav className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 text-base text-muted">
            {more.map((it) => (
              <Link key={it.href} href={it.href} className="py-1.5 hover:text-ink">
                {it.label}
              </Link>
            ))}
          </nav>
          <section aria-label={contact.title} className="mt-7 rounded-card bg-paper-2 p-5">
            <h2 className="text-sm font-semibold">{contact.title}</h2>
            <ul className="mt-3 space-y-4">
              {contact.people.map((p) => (
                <li key={p.email}>
                  <p className="text-sm font-semibold text-muted">{p.name}</p>
                  <ContactLines person={p} callLabel={contact.call} emailLabel={contact.email} className="mt-1" />
                </li>
              ))}
            </ul>
          </section>
          <div className="mt-auto pt-8">
            <Link href={cta.href} className="flex min-h-13 items-center justify-center rounded-full bg-sun px-6 text-base font-semibold text-ink">
              {cta.label}
            </Link>
            {footer ? <div className="mt-6 flex justify-center">{footer}</div> : null}
          </div>
        </div>
      </dialog>
    </div>
  );
}
