# Working on this project

Trailmark Admissions: a trilingual admissions-mentoring site and platform for three Cornell first-year students. The founders chose the name; it has not been legally cleared (see `docs/BRAND_GUIDELINES.md`). Start with `README.md`, then `docs/LAUNCH_CHECKLIST.md` and `docs/KNOWN_ISSUES.md`.

@AGENTS.md

## Rules that come from the founders. Do not break them.

- **Never fabricate.** No invented accomplishments, admissions results, scores, testimonials, reviews, client counts, availability or college data. Missing data stays missing ("Not published").
- **Never guarantee or imply admission**, scholarships or score gains, in any language. A test enforces this.
- **Founder privacy.** The site shows each founder's school, program, test score and named honors, and, at the founders' own request, the one phone number and cornell.edu email address each of them supplied for the business (`src/data/founders.ts`). Nothing else: no GPA, class rank, home addresses or other numbers and addresses. Résumés never enter the repository or `public/`. Do not write about a founder's personal circumstances in any committed file.
- **A founder's family background is never presented as a qualification.**
- **Independent.** Not affiliated with or endorsed by Cornell or any university. Founders are current students, not former admissions officers or licensed professionals. Keep the disclaimer on every page. No university logos.
- **This repository is public.** Site code, founder bios and photos belong here. Pricing strategy, the financial model, the founder credential database, competitor research and marketing plans do not; they are delivered to the founders as files.
- **No secrets** in code, docs, tests or logs.
- **Do not spend money or commit the founders**: no domains, trademarks, hosting, subscriptions, live payments, outreach or deployment without their explicit instruction.
- **Prices stay proposed** (`pricingStatus.approved = false` in `src/data/pricing.ts`) until the founders approve them. Checkout stays in demo or Stripe test mode.
- **Legal pages are drafts.** Never claim legal compliance. Never remove the draft banner without a lawyer's sign-off.
- **Essays: we help, we do not write.** Public copy says what the founders asked it to say: we help with essays (topic, structure, detailed feedback, final polish). It no longer carries "we never write your essay" statements. Never describe the service as writing essays for students, and do not add features that generate or rewrite essay text.
- **The first session is complimentary** for every new family: a 30-minute planning call or a trial lesson. Do not attach conditions to it in copy that the booking flow does not enforce.
- **Photographs must be licensed and credited.** Campus photographs come from Wikimedia Commons under public-domain, CC0, CC BY or CC BY-SA licences, are listed in `src/data/campus-photos.json` and are credited on `/photo-credits`. Do not add a photograph without its entry. No stock or AI-generated images.

## Commands

```bash
npm run lint && npm run typecheck && npm test && npm run i18n:check && npm run build
```

Browser checks need the test server (`npm run start:e2e`, port 3100, in-memory database, demo accounts, rate limits off), then `npm run e2e`, `npm run a11y`, `node scripts/keyboard-check.mjs`.

In Claude Code cloud sessions: set `PLAYWRIGHT_CHROMIUM=/opt/pw-browsers/chromium`, pass `--trace off` to Playwright, stop the server with `pkill -f next-server`, and rebuild with `rm -rf .next && npx next build` after any source change before running browser checks. The browser suite reuses a running server, so tests must create unique data on each run.

## How the code is organised

- `src/content/{en,zh,ko}/` holds every string. English is the source; Chinese and Korean are partial objects merged over it. Change all three together and run `npm run i18n:check`, which enforces identical keys, placeholders, list lengths and numbers. `legal.docs` stays English until a lawyer approves it.
- `src/data/` holds pricing, founders, services and `colleges.generated.json`. Never edit the generated file by hand; run `npm run import-colleges`.
- `src/server/` holds everything trusted. `src/server/actions/` are Server Actions.
- `src/brand.config.ts` holds the name and contact details.
- Design tokens are in `src/app/globals.css`: white surfaces, evergreen (`pine-*`) and one amber accent (`sun`). The amber button (`variant="accent"`) is reserved for booking the complimentary first session. Text on amber is `ink`; use `pine-700` for small evergreen text and `gold` for amber-coloured text on white.
- Layout rules are in `docs/BRAND_GUIDELINES.md`. The ones that are easy to break: two radii only (`rounded-card`, `rounded-panel`); a raised surface takes `shadow-[var(--shadow-soft)]` or `shadow-[var(--shadow-lift)]` and no border; anything pressable uses `buttonClass()` or the `.press` class; the amber blaze label (`Eyebrow`, `.kicker`) goes only where it says something the heading does not; running text stays near `max-w-[52ch]`.
- Design review tools (Taste Skill, emil-design-eng, Impeccable, Playwright CLI) are in the repository's `.claude/skills/`, and `PRODUCT.md` here is the brief Impeccable reads. They advise; the brand guidelines decide.
- `src/components/home/` holds the homepage sections and their interactive pieces (gallery, first-session picker, service tabs, college map, cost explorer). The map outline in `src/data/us-map.generated.json` is built by `npm run build-map`; never edit it by hand.
- `src/app/directions/` holds three homepage design studies waiting for a founder's pick (`/directions`, English only, `noindex`, not linked from the site). It is a second root layout with its own fonts and CSS, excluded from locale routing in `src/proxy.ts`. The studies read their facts from `content.ts` there, which only re-exports the live content and data; never retype a fact into them. Remove the folder, or replace the homepage with the chosen study, before launch.
- Interactive client components on public pages are rendered through `Island` (`src/components/site/Island.tsx`) with plain-data props, so the one-file offline preview (`scripts/preview/`, `npm run preview:file`) can run them. When you add one, wrap it the same way and register it in `scripts/preview/islands.tsx`. `PREVIEW_ISLANDS=1` is for that preview build only.

## Engineering rules learned the hard way

1. **Every export of a `"use server"` file is a public endpoint.** A function that takes trusted arguments (a user id, a price, an invitation) must live in a non-action module such as `src/server/booking.ts`, `invites.ts`, `payments.ts`, `erase.ts` or `retention.ts`.
2. **Authorization goes through `can()` in `src/server/authz.ts`.** Do not write role checks inline. Deny with `notFound()` and an audit entry.
3. **Inside a `sql` template, write table-qualified columns literally** (`"essays"."id"`). Drizzle drops the table name from `${schema.table.column}` in subqueries, which silently compares a column with itself.
4. **Checkout must fail closed.** Any change to `resolvePaymentMode()` needs the payment-mode tests updated, and a production build must never return `demo` or `stripe-test`.
5. **Log with `logError()`**, never `console.error(err)`: database errors carry emails, birth dates and essay text.
6. **Do not delete a `users` row directly.** Use `eraseUser()`.
7. **Forms:** React 19 resets a form after its action. `ActionForm` keeps the visitor's input through `keepValues`; use it. `Field` uses the field name as the element id, so two forms on one page must not share field names.
8. **Layout:** grid children need `min-width: 0` and scroll containers need `relative`, or wide content overflows on phones. Unlayered CSS beats Tailwind utilities; the Chinese and Korean headline sizes rely on that.
9. **Next.js 16:** `params`, `searchParams`, `cookies()` and `headers()` are async; the request hook is `src/proxy.ts`; the root layout is `src/app/[locale]/layout.tsx`. Read `node_modules/next/dist/docs/` before framework changes.
10. **Anything a visitor is promised** (reply times, refunds, retention periods, cookies) must match what the code does. When one changes, change the other and the relevant document in `docs/`.

## Before you say something is done

Run the full check line above, rebuild, run the browser tests and the accessibility audit, and look at the page at 390 and 1440 pixels in all three languages. Update `docs/TESTING_REPORT.md`, `docs/KNOWN_ISSUES.md` and `docs/DECISION_LOG.md` when the facts in them change.
