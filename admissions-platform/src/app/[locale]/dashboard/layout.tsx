import Link from "next/link";
import type { ReactNode } from "react";
import { fmt } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { signOut } from "@/server/actions/auth";
import { requireUser } from "@/server/auth";
import { env } from "@/server/env";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function DashboardLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale, dict } = await loadLocale(params);
  const user = await requireUser(locale);
  const t = dict.app.dash;
  const nav = [
    { path: "/dashboard", label: t.nav.home },
    ...(user.role === "mentor" ? [{ path: "/dashboard/availability", label: t.nav.availability }] : []),
    ...(user.isAdmin ? [{ path: "/dashboard/admin", label: t.nav.admin }] : []),
    { path: "/dashboard/account", label: t.nav.account },
  ];
  return (
    <div className="plain-cjk min-h-[70vh] bg-paper-2">
      <div className="border-b border-line bg-paper">
        <div className="container-x flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
          <div className="min-w-0">
            <p className="eyebrow text-lamp">{user.isAdmin ? `${t.roles[user.role]} · ${t.roles.admin}` : t.roles[user.role]}</p>
            <p className="display mt-1 truncate text-3xl">{fmt(t.hello, { name: user.name.split(" ")[0] })}</p>
          </div>
          <nav aria-label={t.title} className="flex flex-wrap items-center gap-x-1 gap-y-2 text-sm">
            {nav.map((n) => (
              <Link key={n.path} href={href(locale, n.path)} className="inline-flex min-h-10 items-center rounded-card px-3.5 font-medium hover:bg-ink/[0.06]">
                {n.label}
              </Link>
            ))}
            <form action={signOut}>
              <input type="hidden" name="locale" value={locale} />
              <button className="press inline-flex min-h-10 items-center rounded-card border border-line px-3.5 font-medium text-muted hover:border-ink hover:text-ink">{dict.app.auth.signOut}</button>
            </form>
          </nav>
        </div>
      </div>
      <div className="container-x py-8 sm:py-10">
        {env.seedDemo ? <p className="mb-6 rounded-card border border-ink/40 bg-ink/[0.07] px-4 py-2.5 text-sm text-lamp">{t.demoNotice}</p> : null}
        {children}
      </div>
    </div>
  );
}
