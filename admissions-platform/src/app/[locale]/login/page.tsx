import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm, Checkbox, Field, Submit } from "@/components/forms/ActionForm";
import { AuthShell } from "@/components/forms/AuthShell";
import { InviteNotice } from "@/components/forms/InviteNotice";
import { href } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { signIn } from "@/server/actions/auth";
import { getCurrentUser } from "@/server/auth";
import { lookupInvite } from "@/server/invites";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
type Params = { params: Promise<{ locale: string }>; searchParams: Promise<{ invite?: string; reset?: string }> };

export default async function LoginPage({ params, searchParams }: Params) {
  const { locale, dict } = await loadLocale(params);
  const sp = await searchParams;
  if (await getCurrentUser()) redirect(href(locale, "/dashboard"));
  const t = dict.app.auth;
  const invite = await lookupInvite(sp.invite);
  return (
    <AuthShell
      title={t.loginTitle}
      body={t.loginBody}
      footer={
        <p>
          {t.noAccount}{" "}
          <Link href={href(locale, `/signup${invite && sp.invite ? `?invite=${encodeURIComponent(sp.invite)}` : ""}`)} className="tap font-medium text-lamp underline underline-offset-2">
            {t.createAccount}
          </Link>
        </p>
      }
    >
      {sp.reset ? <p className="mb-5 rounded-card border border-leaf/30 bg-leaf/10 px-4 py-3 text-sm">{t.resetOk}</p> : null}
      {invite ? <InviteNotice invite={invite} t={t} /> : null}
      <ActionForm action={signIn} errors={dict.app.errors} hidden={{ locale, ...(invite && sp.invite ? { invite: sp.invite } : {}) }} className="space-y-5">
        <Field label={t.email} name="email" type="email" autoComplete="username" required maxLength={254} defaultValue={invite?.email} />
        <Field label={t.password} name="password" type="password" autoComplete="current-password" required />
        {invite ? <Checkbox name="linkConsent">{t.inviteConsent}</Checkbox> : null}
        <Submit pendingLabel={dict.app.form.sending} className="w-full">
          {t.loginSubmit}
        </Submit>
        <p className="text-center text-sm">
          <Link href={href(locale, "/forgot-password")} className="tap text-muted underline underline-offset-2 hover:text-ink">
            {t.forgot}
          </Link>
        </p>
      </ActionForm>
    </AuthShell>
  );
}
