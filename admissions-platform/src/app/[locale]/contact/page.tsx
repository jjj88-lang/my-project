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
      {/* The three founders as rows: a face (or, without a photograph, a score), a name, and the two ways to reach them.
          This page carries the contacts itself, so the same band in the footer is switched off here (see globals.css). */}
      <Section labelledBy="contact-direct" className="!pb-14 sm:!pb-20">
        <div data-own-contacts className="grid gap-x-16 gap-y-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <h2 id="contact-direct" className="display text-5xl">
            {t.directTitle}
          </h2>
          <p className="max-w-[44ch] text-muted">{t.directBody}</p>
        </div>
        <ul className="mt-10 border-t border-line">
          {founders.map((f) => (
            <li key={f.slug} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-5 gap-y-2 border-b border-line py-5 sm:grid-cols-[5.5rem_minmax(0,5fr)_minmax(0,6fr)] sm:gap-x-8">
              <FounderPortrait founder={f} sizes="96px" className="w-full" />
              <div>
                <h3 className="display text-4xl">
                  <Link href={href(locale, `/founders/${f.slug}`)} className="transition-colors duration-200 hover:text-lamp">
                    {f.name}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-muted">{dict.founders.people[f.slug].languages}</p>
              </div>
              <ContactLines person={{ name: f.name, ...f.contact }} callLabel={dict.site.contact.call} emailLabel={dict.site.contact.email} className="col-span-2 sm:col-span-1 sm:!flex-row sm:flex-wrap sm:gap-x-8 sm:!text-base" />
            </li>
          ))}
        </ul>
      </Section>
      <Section tone="paper-2" labelledBy="contact-form">
        <div className="grid gap-x-20 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
          <div>
            <h2 id="contact-form" className="display text-5xl">
              {t.formTitle}
            </h2>
            <ActionForm action={sendContact} errors={dict.app.errors} hidden={{ locale }} success={<p className="text-lg">{t.ok}</p>} className="mt-8 space-y-5">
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
          </div>
          {/* Two notes beside the form, as lines. The form's own button is this page's one solid plate. */}
          <aside className="self-start lg:sticky lg:top-28">
            <div className="border-t border-line py-6">
              <h2 className="text-lg font-[650]">{t.asideTitle}</h2>
              <p className="mt-2 max-w-[44ch] leading-relaxed text-muted">{t.asideBody}</p>
              <ButtonLink href={href(locale, "/book")} variant="ghost" className="mt-5">
                {dict.site.nav.book}
              </ButtonLink>
            </div>
            <div className="border-y border-line py-6">
              <h2 className="text-lg font-[650]">{t.safetyTitle}</h2>
              <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-muted">{t.safetyBody}</p>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
