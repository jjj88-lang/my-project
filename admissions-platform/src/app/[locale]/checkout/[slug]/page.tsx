import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ActionForm, Checkbox, Field, Submit } from "@/components/forms/ActionForm";
import { ButtonLink, Check, fmt } from "@/components/ui/primitives";
import { formatPrice, packageBySlug, pricingStatus } from "@/data/pricing";
import { href, localeMeta } from "@/i18n/config";
import { loadLocale } from "@/lib/page";
import { createCheckout } from "@/server/actions/checkout";
import { getCurrentUser } from "@/server/auth";
import { getDb, schema } from "@/server/db/client";
import { paymentMode } from "@/server/payments";
import { ageOn } from "@/server/time";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
type Params = { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<{ cancelled?: string }> };

export default async function CheckoutPage({ params, searchParams }: Params) {
  const { slug } = await params;
  const { locale, dict } = await loadLocale(params);
  const sp = await searchParams;
  const pkg = packageBySlug(slug);
  if (!pkg || !pkg.purchasable) notFound();
  const t = dict.app.checkout;
  const p = dict.pricing;
  const item = (p.items as Record<string, { name: string; tagline: string; includes: string[] } | undefined>)[pkg.slug];
  if (!item) notFound();
  const user = await getCurrentUser();
  const mode = paymentMode();
  const price = formatPrice(pkg.priceCents, localeMeta[locale].dateLocale);

  let students: { id: string; name: string }[] = [];
  let blocked: string | null = null;
  if (user?.role === "parent") {
    const db = await getDb();
    students = await db.select({ id: schema.users.id, name: schema.users.name }).from(schema.familyLinks).innerJoin(schema.users, eq(schema.users.id, schema.familyLinks.studentId)).where(eq(schema.familyLinks.parentId, user.id));
  } else if (user?.role === "student") {
    if (!user.birthDate || ageOn(user.birthDate) < 18) blocked = dict.app.errors.adult_only;
  } else if (user) {
    blocked = dict.app.errors.forbidden;
  }

  return (
    <div className="bg-paper-2">
      <div className="container-x py-14 sm:py-20">
        <p className="eyebrow text-pine-700">{t.metaTitle}</p>
        <h1 className="display mt-3 text-5xl sm:text-6xl">{t.title}</h1>
        {!pricingStatus.approved || mode !== "stripe-live" ? <p className="mt-5 max-w-2xl rounded-xl border border-pine-600/40 bg-pine-600/10 px-4 py-3 text-sm text-pine-700">{t.proposed}</p> : null}
        {sp.cancelled ? (
          <p role="status" className="mt-4 max-w-2xl rounded-xl border border-line bg-card px-4 py-3 text-sm">
            <strong className="font-semibold">{t.cancelledTitle}</strong> {t.cancelledBody}
          </p>
        ) : null}

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_26rem]">
          <section aria-labelledby="pay" className="order-2 rounded-card border border-line bg-paper p-7 sm:p-9 lg:order-1">
            <h2 id="pay" className="text-xl font-semibold">
              {user ? (blocked || mode === "closed" ? t.title : t.forStudent) : t.signInTitle}
            </h2>
            {!user ? (
              <div className="mt-5">
                <p className="text-muted">{t.signInFirst}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <ButtonLink href={href(locale, "/login")} variant="primary">
                    {dict.app.auth.loginSubmit}
                  </ButtonLink>
                  <ButtonLink href={href(locale, "/signup")} variant="ghost">
                    {dict.app.auth.createAccount}
                  </ButtonLink>
                </div>
              </div>
            ) : mode === "closed" ? (
              <div className="mt-5">
                <p className="text-muted">{p.labels.checkoutSoon}</p>
                <ButtonLink href={href(locale, "/book")} variant="primary" className="mt-6" arrow>
                  {dict.site.nav.book}
                </ButtonLink>
              </div>
            ) : blocked ? (
              <p role="alert" className="mt-5 rounded-xl border border-pine-600/40 bg-pine-600/10 px-4 py-3 text-sm text-pine-700">
                {blocked}
              </p>
            ) : (
              <ActionForm action={createCheckout} errors={dict.app.errors} hidden={{ slug: pkg.slug, locale }} className="mt-5 space-y-6">
                {user.role === "student" ? (
                  <>
                    <input type="hidden" name="student" value="self" />
                    <p className="text-muted">
                      {t.self}: {user.name}
                    </p>
                  </>
                ) : (
                  <Field label={dict.app.dash.parent.students} name="student" as="select" defaultValue={students[0]?.id ?? "later"}>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                    <option value="later">{t.studentLater}</option>
                  </Field>
                )}
                <Checkbox name="agree">
                  {t.agree}{" "}
                  <Link href={href(locale, "/legal/terms")} target="_blank" className="underline underline-offset-2">
                    {dict.app.auth.terms}
                  </Link>
                  {" · "}
                  <Link href={href(locale, "/legal/refunds")} target="_blank" className="underline underline-offset-2">
                    {dict.site.footer.refunds}
                  </Link>
                </Checkbox>
                <Submit pendingLabel={dict.app.form.sending} className="w-full sm:w-auto">
                  {mode === "demo" ? t.payDemo : t.pay}
                </Submit>
                <p className="text-xs leading-relaxed text-muted">{mode === "demo" ? t.demoBody : t.secure}</p>
              </ActionForm>
            )}
          </section>

          <aside aria-labelledby="summary" className="order-1 h-fit rounded-card border border-line bg-card p-7 lg:order-2">
            <h2 id="summary" className="eyebrow text-muted">
              {t.summary}
            </h2>
            <p className="mt-4 text-xl font-semibold">{item.name}</p>
            <p className="mt-1 text-muted">{item.tagline}</p>
            <p className="num mt-2 text-xs text-muted">
              {pkg.sessions === 1 ? p.labels.session : fmt(p.labels.sessions, { n: pkg.sessions })} · {fmt(p.labels.minutes, { n: pkg.minutesPerSession })}
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {item.includes.map((line) => (
                <li key={line} className="flex gap-2.5">
                  <Check className="mt-1 text-pine-700" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-baseline justify-between border-t border-line pt-5">
              <span className="font-medium">{t.total}</span>
              <span className="display text-4xl">{price}</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {t.noRenewal} {t.refund}
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
