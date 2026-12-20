import Link from "next/link";
import { ActionForm, Checkbox, Field, Submit } from "@/components/forms/ActionForm";
import { ContactLines } from "@/components/site/ContactMenu";
import { FounderPortrait } from "@/components/site/FounderPortrait";
import { ButtonLink, PageHero, Section } from "@/components/ui/primitives";
import { founders } from "@/data/founders";
import { href } from "@/i18n/config";
import { loadLocale, pageMeta, type LocaleParams } from "@/lib/page";
import { sendContact } from "@/server/actions/public";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  return pageMeta(locale, "/contact", dict.app.contact.metaTitle, dict.app.contact.metaDescription);
}

export default async function ContactPage({ params }: LocaleParams) {
  const { locale, dict } = await loadLocale(params);
  const t = dict.app.contact;
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} body={t.body} />
      <Section className="!pb-0 !pt-14" labelledBy="contact-direct">
        <h2 id="contact-direct" className="display text-3xl sm:text-4xl">
          {t.directTitle}
        </h2>
        <p className="mt-3 max-w-2xl text-lg text-muted">{t.directBody}</p>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {founders.map((f) => (
            <li key={f.slug} className="card-x flex items-center gap-4 p-5">
              <FounderPortrait founder={f} pendingLabel="" sizes="80px" className="!aspect-square w-20 shrink-0 !rounded-card [&_span]:!mt-0 [&_span]:!text-2xl" />
              <div className="min-w-0">
                <p className="font-semibold">{f.name}</p>
                <p className="text-sm text-muted">{dict.founders.people[f.slug].languages}</p>
                <ContactLines person={{ name: f.name, ...f.contact }} callLabel={dict.site.contact.call} emailLabel={dict.site.contact.email} className="mt-2 !text-sm" />
              </div>
            </li>
          ))}
        </ul>
      </Section>
      <Section className="!pt-14" labelledBy="contact-form">
        <h2 id="contact-form" className="display text-3xl sm:text-4xl">
          {t.formTitle}
        </h2>
        <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-20">
          <ActionForm action={sendContact} errors={dict.app.errors} hidden={{ locale }} success={<p className="text-lg">{t.ok}</p>} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t.name} name="name" autoComplete="name" required maxLength={120} />
              <Field label={t.email} name="email" type="email" autoComplete="email" required maxLength={254} />
            </div>
            <Field label={t.topic} name="topic" as="select" defaultValue="general">
              {Object.entries(t.topics).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Field>
            <Field label={t.message} name="message" as="textarea" required maxLength={4000} help={t.under13} />
            <Checkbox name="consent">
              {t.consent}{" "}
              <Link href={href(locale, "/legal/privacy")} className="underline underline-offset-2">
                {dict.site.footer.privacy}
              </Link>
            </Checkbox>
            <div className="pt-2">
              <Submit pendingLabel={dict.app.form.sending}>{t.submit}</Submit>
            </div>
          </ActionForm>
          <aside className="space-y-6">
            <div className="rounded-card bg-sage p-7">
              <h2 className="text-lg font-semibold">{t.asideTitle}</h2>
              <p className="mt-2 text-muted">{t.asideBody}</p>
              <ButtonLink href={href(locale, "/book")} variant="accent" className="mt-5" arrow>
                {dict.site.nav.book}
              </ButtonLink>
            </div>
            <div className="rounded-card border border-line bg-paper-2 p-7">
              <h2 className="text-lg font-semibold">{t.safetyTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t.safetyBody}</p>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
