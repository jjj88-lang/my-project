"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useSignedIn } from "@/lib/use-signed-in";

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
  footer,
}: {
  items: NavItem[];
  secondary: NavItem[];
  account: { signIn: NavItem; dashboard: NavItem };
  cta: NavItem;
  labels: { menu: string; close: string };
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
        className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-white"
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
        className="on-dark m-0 h-dvh max-h-none w-screen max-w-none bg-night p-0 text-paper backdrop:bg-black/60"
      >
        <div className="flex h-full flex-col overflow-y-auto px-5 pb-8 pt-4">
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex size-11 items-center justify-center rounded-full border border-white/20"
            >
              <span className="sr-only">{labels.close}</span>
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </button>
          </div>
          <nav className="mt-6 flex flex-col">
            {items.map((it) => (
              <Link key={it.href} href={it.href} className="display border-b border-white/10 py-4 text-4xl">
                {it.label}
              </Link>
            ))}
          </nav>
          <nav className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 text-base text-mist">
            {more.map((it) => (
              <Link key={it.href} href={it.href} className="py-1.5 hover:text-white">
                {it.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto pt-8">
            <Link href={cta.href} className="flex min-h-13 items-center justify-center rounded-full bg-ember-600 px-6 text-base font-medium text-white">
              {cta.label}
            </Link>
            {footer ? <div className="mt-6 flex justify-center">{footer}</div> : null}
          </div>
        </div>
      </dialog>
    </div>
  );
}
