import Link from "next/link";
import { ActionForm, Field, Submit } from "@/components/forms/ActionForm";
import { AuthShell } from "@/components/forms/AuthShell";
import { href } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { resetPassword } from "@/server/actions/auth";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" as const };

export default async function ResetPasswordPage({ params }: { params: Promise<{ locale: string; token: string }> }) {
  const { token } = await params;
  const { locale, dict } = await loadLocale(params);
  const t = dict.app.auth;
  return (
    <AuthShell title={t.resetTitle}>
      <ActionForm
        action={resetPassword}
        errors={dict.app.errors}
        hidden={{ locale, token }}
        success={
          <p>
            {t.resetOk}{" "}
            <Link href={href(locale, "/login")} className="tap font-medium underline underline-offset-2">
              {t.loginSubmit}
            </Link>
          </p>
        }
        className="space-y-5"
      >
        <Field label={t.newPassword} name="password" type="password" autoComplete="new-password" required minLength={10} help={t.passwordHelp} />
        <Field label={dict.app.dash.account.next} name="confirm" type="password" autoComplete="new-password" required />
        <Submit pendingLabel={dict.app.form.saving} className="w-full">
          {t.resetSubmit}
        </Submit>
      </ActionForm>
    </AuthShell>
  );
}
