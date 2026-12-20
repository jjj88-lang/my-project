# Launch checklist

Last updated: 2026-12-06

The site is a working preview. It is **not ready for the public.** Nothing below has been done unless it is ticked. "Blocker" means do not accept a real family, or a real payment, until it is closed.

## 1. Decide whether the business can exist in this form (blockers)

- [ ] **Permission to work.** Every founder confirms they are allowed to do this work. Anyone studying in the U.S. on a student visa must ask an immigration attorney and the university's international student office **before doing any work for the business, paid or unpaid**: founding, owning shares, mentoring and marketing may each be treated differently, and the consequences of getting it wrong are severe. If a founder cannot take part, the site must change: their profile, any sessions only they can offer, and every "three founders" statement. Details are in the private founder memo, not in this repository.
- [ ] **Cornell's rules.** Read Cornell's policies on using the university's name, on students running a business, and on using campus housing, networks or email for one. Counsel should confirm that describing the founders as "Cornell students" is acceptable as written.
- [ ] **Entity.** Choose and form a legal entity, with an operating agreement covering ownership, roles, what happens if a founder leaves, and who signs. Get an EIN and a business bank account.
- [ ] **Working with minors.** Decide and write down safeguarding rules: background checks, a second adult copied on messages, whether sessions are recorded, how a concern about a mentor is handled, and what must be reported to authorities. Get counsel's view on duties that apply.
- [ ] **Insurance.** Ask a broker about general and professional liability cover for tutoring and advising minors.

## 2. Name and brand (blockers)

- [x] Founders choose the name: Trailmark Admissions (6 December 2026).
- [ ] Decide whether personal phone numbers and cornell.edu addresses stay on the site, or are replaced by a business number and inbox. Check the university's policy on using its email for a business.
- [ ] Counsel reads the essay-help pages together with the terms of service.
- [ ] Each founder looks at `/photo-credits` and the campus photographs, and confirms they are comfortable with them.
- [x] Homepage direction: a founder chose A, "Blue Hour" (20 December 2026), and the whole site now follows it in all three languages.
- [ ] All three founders look at the new site on their own phones and laptops and confirm the dark look, or ask for changes. Show it to two or three parents as well: an earlier brief asked for a light site because "more people like" it.
- [ ] Delete the design studies (`src/app/directions/`, the line in `src/proxy.ts`, `e2e/directions.spec.ts`) so they are not published with the site.
- [ ] A fluent reader checks how the Korean and Chinese headline faces look, and `npm run build-fonts` is run again after any change to Korean or Chinese headlines.
- [ ] A trademark attorney clears the name (Class 41 education services; Classes 9 and 42 for software). Start with the registered TRAILMARKE mark in Class 41. The preliminary screen in `docs/BRAND_GUIDELINES.md` is not a clearance. Do not buy a domain or print anything before this.
- [ ] Register the domain and matching social handles. Create company email addresses, including `privacy@` and `security@`.
- [ ] If the name changes: edit `src/brand.config.ts`, replace the word in `src/content/*`, replace the mark in `src/components/site/Logo.tsx`.

## 3. Founder sign-off on what the site says (blockers)

- [ ] **Each founder reads their own profile** and confirms every fact, score, honor, number and date. Remove anything they would not say in front of an admissions officer.
- [ ] Each founder checks their published test score against the official score report (Justin ACT 36; Taiyo SAT 1600 and ACT 36; Brian SAT 1600 and IB 43/45) and says whether any of them is a superscore.
- [ ] Brian supplies a photo and his list of admissions results, or confirms the profile should stay as it is.
- [ ] Confirm that publishing ACT and IB scores and named honors is still what each founder wants. GPA and class rank are deliberately not shown.
- [ ] **Prices.** Approve, change or remove every price in `src/data/pricing.ts`, then set `pricingStatus.approved = true`. Until then the site labels them as proposed and live payments stay off.
- [ ] **Promises.** Read the pricing, methodology, parents, how-it-works and FAQ pages as promises you must keep: reply within two business days; respond to a concern within one business day; a written summary after each session; monthly reports; free rescheduling up to 24 hours before; the refund rule; the planned reduced-fee places. Keep only what you will do.
- [ ] Read all eight guides under `/resources` and the four tools. They speak in your voice.
- [ ] Re-open every competitor price in `marketReferences` (`src/data/pricing.ts`) and correct or remove it. They came from search summaries.

## 4. Legal documents (blockers)

- [ ] A lawyer reviews the privacy policy, terms, refund policy, disclaimer, cookie policy and accessibility statement in `src/content/en/legal.ts`, and fills in the entity name, address, governing law and contact addresses.
- [ ] The same lawyer answers the questions at the end of `docs/PRIVACY_REQUIREMENTS.md` (children, guardians, international families, retention, breach notice).
- [ ] After approval: update `LEGAL_VERSION`, remove the draft banner, and translate the approved documents into Chinese and Korean.
- [ ] Sign data-processing agreements with each provider and list the categories in the privacy policy.

## 5. Language (blockers for the Chinese and Korean sites)

- [ ] A fluent Korean reader reviews every Korean page. Brian is fluent and can do this.
- [ ] A fluent Chinese reader reviews every Chinese page. Nobody on the team can; commission it.
- [ ] Set `translationStatus` to `reviewed` in `src/i18n/config.ts` only after each review.
- [ ] Decide whether to keep the Chinese site at all while all calls are in English. The pages say so plainly; a Chinese-speaking mentor or interpreter would change the offer.
- [ ] Test loading the site from mainland China and from Korea.

## 6. Services and accounts

- [ ] Hosting, database (with backups and a tested restore), email provider (SPF, DKIM, DMARC), Stripe. See `docs/DEPLOYMENT.md`. The Stripe account owner must be an adult with a U.S. tax identity; decide who.
- [ ] Set every environment variable. Generate `APP_SECRET`. Set `TRUSTED_PROXY_HOPS` for the host.
- [ ] Schedule the hourly job (reminders and data retention). Without it nothing is deleted.
- [ ] Create each founder's mentor account with a long unique password.
- [ ] **Each mentor enters real availability and a meeting link.** The booking page is empty until they do.
- [ ] Turn on Dependabot and secret scanning for the repository. Add a CI workflow that runs the release checks.

## 7. Before taking money (blockers)

- [ ] Add email verification at sign-up and two-factor sign-in for administrators (`docs/SECURITY.md`).
- [ ] Stripe test mode end to end on the staging site: purchase, full refund, failed card, abandoned checkout, webhook redelivery.
- [ ] Send every email type to real inboxes in all three languages.
- [ ] Run the browser tests in Firefox and Safari; check by hand on an iPhone and an Android phone.
- [ ] One full screen-reader pass on booking, sign-up, checkout and the student workspace.
- [ ] A professional security review or penetration test.
- [ ] Decide who watches the contact inbox, the privacy requests and the host's alerts, and how fast. Write the incident plan in `docs/SECURITY.md` with names in it.
- [ ] Verify each college's deadlines and testing policy for the coming cycle before showing any, or keep them hidden as now.
- [ ] Refresh the college data (`npm run import-colleges`).

## 8. Go live

- [ ] `pricingStatus.approved = true`, `NEXT_PUBLIC_SITE_STAGE=production`, live Stripe keys, `ALLOW_LIVE_PAYMENTS=true`. One real purchase, refunded in full.
- [ ] Confirm the preview ribbon is gone, `robots.txt` allows crawling, and the sitemap lists the real domain.
- [ ] Submit the sitemap to Google Search Console and Bing. Add Naver only if Korea is being pursued.
- [ ] Start with a small number of families you know. Ask for written feedback. **Do not publish any of it without written consent (a parent's, for a minor).**

## Never, at any stage

- Guarantee or imply admission, a scholarship or a score.
- Publish a testimonial, result or review that is not real and consented to.
- Show availability that is not real.
- Write any part of a student's essay.
- Use a university's logo or imply its endorsement.
- Send bulk unsolicited messages or scrape contact details.
