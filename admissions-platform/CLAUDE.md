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

Browser checks need the test server (`npm run start:e2e`, port 3100, in-memory database, demo accounts, rate limits off), then `npm run e2e`, `npm run a11y`, `node scripts/keyboard-check.mjs`, `npm run craft`.

In Claude Code cloud sessions: set `PLAYWRIGHT_CHROMIUM=/opt/pw-browsers/chromium`, pass `--trace off` to Playwright, stop the server with `pkill -f next-server`, and rebuild with `rm -rf .next && npx next build` after any source change before running browser checks. The browser suite reuses a running server, so tests must create unique data on each run.

## How the code is organised

- `src/content/{en,zh,ko}/` holds every string. English is the source; Chinese and Korean are partial objects merged over it. Change all three together and run `npm run i18n:check`, which enforces identical keys, placeholders, list lengths and numbers. `legal.docs` stays English until a lawyer approves it.
- `src/data/` holds pricing, founders, services and `colleges.generated.json`. Never edit the generated file by hand; run `npm run import-colleges`.
- `src/server/` holds everything trusted. `src/server/actions/` are Server Actions.
- `src/brand.config.ts` holds the name and contact details.
- The look is "Blue Hour" (`docs/BRAND_GUIDELINES.md`). Design tokens are in `src/app/globals.css`: a night ground (`paper`, `paper-2`, `card`), bone text (`ink`, `muted`) and one lamp accent (`lamp`). The page's one solid button is a plate of bone (`variant="accent"` for booking the complimentary first session, `primary` for a form's submit); everything else is `ghost`. Text on a bone plate is `paper`; mark that block `on-light` so focus rings show.
- The rules that are easy to break: corners are cut (`rounded-card` is 2px, photographs take none) and nothing is a pill; lists are rows under hairlines, not grids of cards; no label above a headline (`.kicker` names a list, it is not an eyebrow); buttons carry no arrows; headlines use `.display` with `.t-title`, `.t-section`, `.t-figure` or a size step; anything pressable uses `buttonClass()`, `chipClass()` or `.press`; campus photographs take `.still` and a credit line from `photoCredit()`; running text stays near `max-w-[52ch]`.
- A page must not open every scene with `SectionHead split`. The other openings are `PhotoScene` (`src/components/site/PhotoScene.tsx`: a section title over a held photograph, full width, at most two on a page), a figure set screen-large (`.scene__num`), a side title that holds (`lg:sticky`), and the sheet of bone. The class `bone` turns every colour token over inside a block and is used for the price list only (homepage and pricing page). Inside it write colours as tokens, never as hex, or they will not turn over.
- A figure set as a headline (`display num`) does not wrap; a phrase that happens to carry both classes needs `whitespace-normal`. A text link or text button on its own line takes `.tap`. External links use `<Out />`, never a typed arrow. A page's opening photograph is `loading="eager" fetchPriority="high"`; campus photographs are `quality={60}`.
- The narrative pages (about, parents, students, international, methodology, how it works, data methodology) are content blocks in `src/content/*/pages.ts`, rendered by `src/components/site/Blocks.tsx`, where each kind of block has one form. A page file can open one block on a wide shot with `scenes={{ index: "photo-slug" }}`; the photograph is chosen there, not in the content.
- Motion is CSS only and the still page is the default: load animations sit inside `prefers-reduced-motion: no-preference`, scroll-driven ones also inside `@supports (animation-timeline: view())`. Write the animation name in every `animation:` shorthand (the CSS pipeline turns a nameless one into `none`) and set `animation-timeline` after it.
- Korean and Chinese headlines use display faces cut down to the characters the site uses. After changing Korean or Chinese headlines, run `npm run build-fonts` against a running site and commit `public/fonts/` (`docs/LOCALIZATION.md`).
- Design review tools (Taste Skill, emil-design-eng, Impeccable, Playwright CLI) are in the repository's `.claude/skills/`, and `PRODUCT.md` here is the brief Impeccable reads. They advise; the brand guidelines decide.
- `src/components/home/` holds the homepage: the opening (`Hero.tsx`), the scenes (`sections.tsx`, styled by `scenes.css`) and their interactive pieces (first-session picker, service tabs, year-by-year path, college map, cost explorer). The closing scene used on most pages is `src/components/site/FinalCta.tsx`. The map outline in `src/data/us-map.generated.json` is built by `npm run build-map`; never edit it by hand.
- `src/app/directions/` holds the three homepage design studies of December 2026 (`/directions`, English only, `noindex`, not linked from the site). A founder chose A, "Blue Hour", and the site now follows it; the studies are kept as the record of that choice and are to be deleted before launch. It is a second root layout with its own fonts and CSS, excluded from locale routing in `src/proxy.ts`.
- Interactive client components on public pages are rendered through `Island` (`src/components/site/Island.tsx`) with plain-data props, so the one-file offline preview (`scripts/preview/`, `npm run preview:file`) can run them. When you add one, wrap it the same way and register it in `scripts/preview/islands.tsx`. Such a component must not import `src/brand.config.ts` or anything else that reads the environment: the preview file has none, and one such import stops every interactive part in it. Pass the value in as a prop. `PREVIEW_ISLANDS=1` is for that preview build only.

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

Run the full check line above, rebuild, run the browser tests, the accessibility audit and the craft check (`npm run craft`: broken words, split figures and lopsided columns at four widths in three languages, which a look at two widths misses), and look at the page at 390 and 1440 pixels in all three languages. Update `docs/TESTING_REPORT.md`, `docs/KNOWN_ISSUES.md` and `docs/DECISION_LOG.md` when the facts in them change.
