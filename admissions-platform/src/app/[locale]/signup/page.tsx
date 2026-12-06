import Link from "next/link";
import { redirect } from "next/navigation";
import { and, eq, gt, isNull } from "drizzle-orm";
import { AuthShell } from "@/components/forms/AuthShell";
import { SignupForm } from "@/components/forms/SignupForm";
import { fmt } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { getCurrentUser } from "@/server/auth";
import { sha256 } from "@/server/crypto";
import { getDb, schema } from "@/server/db/client";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
type Params = { params: Promise<{ locale: string }>; searchParams: Promise<{ invite?: string; role?: string }> };

export default async function SignupPage({ params, searchParams }: Params) {
  const { locale, dict } = await loadLocale(params);
  const sp = await searchParams;
  if (await getCurrentUser()) redirect(href(locale, "/dashboard"));
  const t = dict.app.auth;
  let inviter: string | undefined;
  let role: "parent" | "student" = sp.role === "student" ? "student" : "parent";
  let invite: string | undefined;
  if (sp.invite) {
    const db = await getDb();
    const rows = await db
      .select({ meta: schema.authTokens.meta })
      .from(schema.authTokens)
      .where(and(eq(schema.authTokens.tokenHash, sha256(sp.invite)), eq(schema.authTokens.purpose, "family_invite"), isNull(schema.authTokens.usedAt), gt(schema.authTokens.expiresAt, new Date())))
      .limit(1);
    const meta = rows[0]?.meta;
    if (meta?.inviterId && (meta.inviteeRole === "parent" || meta.inviteeRole === "student")) {
      invite = sp.invite;
      role = meta.inviteeRole;
      const [u] = await db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, meta.inviterId)).limit(1);
      inviter = u?.name;
    }
  }
  return (
    <AuthShell
      title={t.signupTitle}
      body={t.signupBody}
      footer={
        <p>
          {t.haveAccount}{" "}
          <Link href={href(locale, `/login${invite ? `?invite=${encodeURIComponent(invite)}` : ""}`)} className="font-medium text-ember-700 underline underline-offset-2">
            {t.loginSubmit}
          </Link>
        </p>
      }
    >
      {inviter ? <p className="mb-5 rounded-xl border border-line bg-paper-2 px-4 py-3 text-sm">{fmt(t.inviteNotice, { name: inviter })}</p> : null}
      <SignupForm app={dict.app} locale={locale} invite={invite} initialRole={role} />
    </AuthShell>
  );
}
