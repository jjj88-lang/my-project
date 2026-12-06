import Link from "next/link";
import { ActionForm, Field, Submit } from "@/components/forms/ActionForm";
import { Panel, smallButton } from "@/components/dash/ui";
import { href, localeMeta, locales } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { changePassword, updateProfile } from "@/server/actions/dashboard";
import { requireUser } from "@/server/auth";

export const dynamic = "force-dynamic";

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, dict } = await loadLocale(params);
  const user = await requireUser(locale);
  const t = dict.app.dash.account;
  const zones = Intl.supportedValuesOf("timeZone");
  if (!zones.includes(user.timezone)) zones.unshift(user.timezone);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <h1 className="sr-only">{dict.app.dash.nav.account}</h1>
      <Panel id="profile" title={t.title} meta={user.email}>
        <ActionForm action={updateProfile} errors={dict.app.errors} success={<p>{t.saved}</p>} className="space-y-5">
          <Field label={t.name} name="name" defaultValue={user.name} required maxLength={120} autoComplete="name" />
          <Field label={t.timezone} name="timezone" as="select" defaultValue={user.timezone}>
            {zones.map((z) => (
              <option key={z}>{z}</option>
            ))}
          </Field>
          <Field label={t.language} name="locale" as="select" defaultValue={user.locale}>
            {locales.map((l) => (
              <option key={l} value={l}>
                {localeMeta[l].label}
              </option>
            ))}
          </Field>
          <Submit pendingLabel={dict.app.form.saving}>{dict.app.form.save}</Submit>
        </ActionForm>
      </Panel>
      <div className="space-y-5">
        <Panel id="password" title={t.password}>
          <ActionForm action={changePassword} errors={dict.app.errors} success={<p>{t.passwordSaved}</p>} className="space-y-5">
            <Field label={t.current} name="current" type="password" autoComplete="current-password" required />
            <Field label={t.next} name="password" type="password" autoComplete="new-password" required help={dict.app.auth.passwordHelp} />
            <Submit pendingLabel={dict.app.form.saving}>{dict.app.form.save}</Submit>
          </ActionForm>
        </Panel>
        <Panel id="data" title={t.export}>
          <p className="text-sm text-muted">{t.exportBody}</p>
          <a href="/api/account/export" download className={`${smallButton} mt-4`}>
            {t.export}
          </a>
          <h3 className="mt-7 font-medium">{t.deleteTitle}</h3>
          <p className="mt-1 text-sm text-muted">
            {t.deleteBody}{" "}
            <Link href={href(locale, "/legal/privacy-requests")} className="font-medium text-ember-700 underline underline-offset-2">
              {dict.app.privacyRequests.metaTitle}
            </Link>
          </p>
        </Panel>
      </div>
    </div>
  );
}
