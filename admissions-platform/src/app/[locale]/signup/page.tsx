import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/forms/AuthShell";
import { SignupForm } from "@/components/forms/SignupForm";
import { InviteNotice } from "@/components/forms/InviteNotice";
import { href } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { getCurrentUser } from "@/server/auth";
import { lookupInvite } from "@/server/invites";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
type Params = { params: Promise<{ locale: string }>; searchParams: Promise<{ invite?: string; role?: string }> };

export default async function SignupPage({ params, searchParams }: Params) {
  const { locale, dict } = await loadLocale(params);
  const sp = await searchParams;
  if (await getCurrentUser()) redirect(href(locale, "/dashboard"));
  const t = dict.app.auth;
  const invite = await lookupInvite(sp.invite);
  const role: "parent" | "student" = invite ? invite.inviteeRole : sp.role === "student" ? "student" : "parent";
  return (
    <AuthShell
      title={t.signupTitle}
      body={t.signupBody}
      footer={
        <p>
          {t.haveAccount}{" "}
          <Link href={href(locale, `/login${invite && sp.invite ? `?invite=${encodeURIComponent(sp.invite)}` : ""}`)} className="font-medium text-ember-700 underline underline-offset-2">
            {t.loginSubmit}
          </Link>
        </p>
      }
    >
      {invite ? <InviteNotice invite={invite} t={t} /> : null}
      <SignupForm app={dict.app} locale={locale} invite={invite ? sp.invite : undefined} inviteEmail={invite?.email} initialRole={role} />
    </AuthShell>
  );
}
