import Link from "next/link";
import { ActionForm, Field, Submit } from "@/components/forms/ActionForm";
import { AuthShell } from "@/components/forms/AuthShell";
import { href } from "@/i18n/config";
import { loadLocale, type LocaleParams } from "@/lib/page";
import { requestPasswordReset } from "@/server/actions/auth";

export const metadata = { robots: { index: false, follow: false } };

export default async function ForgotPasswordPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.app.auth;
  return (
    <AuthShell
      title={t.forgotTitle}
      body={t.forgotBody}
      footer={
        <Link href={href(locale, "/login")} className="tap underline underline-offset-2">
          {t.loginSubmit}
        </Link>
      }
    >
      <ActionForm action={requestPasswordReset} errors={dict.app.errors} hidden={{ locale }} success={<p>{t.forgotOk}</p>} className="space-y-5">
        <Field label={t.email} name="email" type="email" autoComplete="email" required maxLength={254} />
        <Submit pendingLabel={dict.app.form.sending} className="w-full">
          {t.forgotSubmit}
        </Submit>
      </ActionForm>
    </AuthShell>
  );
}
