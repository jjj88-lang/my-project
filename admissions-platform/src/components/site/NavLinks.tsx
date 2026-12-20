"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** The main menu. The page you are on is marked for assistive technology and underlined in lamp. */
export function NavLinks({ items, className = "" }: { items: { href: string; label: string }[]; className?: string }) {
  const pathname = usePathname() ?? "";
  return (
    <ul className={className}>
      {items.map((it) => {
        const current = pathname === it.href || pathname.startsWith(`${it.href}/`);
        return (
          <li key={it.href}>
            <Link href={it.href} aria-current={current ? "page" : undefined} className="nav-link block py-2.5 text-ink/85 hover:text-ink aria-[current=page]:text-ink">
              {it.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
