import Link from "next/link";
import { ActionForm, Field, Submit } from "@/components/forms/ActionForm";
import { PageHero, Section } from "@/components/ui/primitives";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { sendPrivacyRequest } from "@/server/actions/public";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/legal/privacy-requests", dict.app.privacyRequests.metaTitle, dict.app.privacyRequests.metaDescription);
}

export default async function PrivacyRequestsPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.app.privacyRequests;
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <Section className="!pt-14">
        <div className="max-w-2xl">
          <ActionForm action={sendPrivacyRequest} errors={dict.app.errors} hidden={{ locale }} success={<p className="text-lg">{t.ok}</p>} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t.name} name="name" autoComplete="name" required maxLength={120} />
              <Field label={t.email} name="email" type="email" autoComplete="email" required maxLength={254} />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t.relationship} name="relationship" as="select" defaultValue="self">
                {Object.entries(t.relationships).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Field>
              <Field label={t.kind} name="kind" as="select" defaultValue="access">
                {Object.entries(t.kinds).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Field>
            </div>
            <Field label={t.details} name="details" as="textarea" optional={dict.app.form.optional} help={t.detailsHelp} maxLength={2000} />
            <div className="pt-2">
              <Submit pendingLabel={dict.app.form.sending}>{t.submit}</Submit>
            </div>
          </ActionForm>
          <p className="mt-8 text-sm text-muted">
            <Link href={href(locale, "/legal/privacy")} className="link-underline">
              {dict.site.footer.privacy}
            </Link>
          </p>
        </div>
      </Section>
    </>
  );
}
