# Architecture

Last updated: 2026-12-06

## What this is

One Next.js application that serves three things from the same codebase:

1. **The public website** in English, Simplified Chinese and Korean (marketing pages, College Explorer, planning tools, guides, legal pages).
2. **Booking and checkout** (the complimentary first session, paid session scheduling, test-mode payments).
3. **The signed-in platform** for students, parents, mentors and administrators.

There is no separate API server, no client-side state library and no CMS. Content lives in typed TypeScript files; data lives in Postgres.

## Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19 | `src/proxy.ts` replaces `middleware.ts`; `params`, `searchParams` and `cookies()` are async. Read `AGENTS.md` before changing framework code. |
| Language | TypeScript, strict | `npm run typecheck` |
| Styling | Tailwind CSS 4 + a small set of design tokens and classes in `src/app/globals.css` | No component library |
| Database | Postgres through Drizzle ORM | Embedded PGlite when `DATABASE_URL` is empty, so the app runs with zero setup |
| Auth | Our own: scrypt password hashes, hashed session tokens in an HttpOnly cookie | `src/server/auth.ts` |
| Mutations | Server Actions validated with zod | `src/server/actions/*.ts` |
| Payments | Stripe Checkout (hosted page), test mode | Demo provider when no key is set, on preview builds only |
| Email | Resend when configured, otherwise recorded in an outbox table | `src/server/email.ts` |
| Tests | Vitest (unit + integration on an in-memory database), Playwright (end to end), axe-core | See `docs/TESTING_REPORT.md` |

## Directory map

```
src/
  app/
    [locale]/            every page; the root layout lives here (there is no layout above the locale)
      dashboard/         signed-in platform (always rendered per request)
      book/, checkout/   booking and payment flows
      colleges/, tools/  College Explorer and planning tools
    api/                 route handlers: Stripe webhook, calendar file, reminders, account export, health
    robots.ts, sitemap.ts, global-error.tsx
  components/            UI, grouped by area (site, home, booking, colleges, tools, dash, forms, ui)
  content/{en,zh,ko}/    all copy, one file per namespace; zh and ko are layered over en
  data/                  founders.ts, pricing.ts, colleges.generated.json and us-map.generated.json (both generated,
                         never hand-edited), campus-photos.json (every photograph with its author and licence)
  i18n/                  locale config, dictionary loader, structure checker
  lib/                   small client/server helpers
  server/                everything that touches the database or secrets (marked `server-only`)
    actions/             Server Actions (public endpoints: see the rule below)
    db/                  Drizzle schema, client, demo seed
  brand.config.ts        company name, descriptor, contact details: the one place to rename the company
  proxy.ts               sends `/path` to `/{locale}/path` using the saved preference or Accept-Language
drizzle/                 SQL migrations (generated from the schema)
scripts/                 college import, map outline, migrations, admin creation, i18n check, screenshots, a11y, keyboard checks
  preview/               builds and tests the single-file offline preview (see below)
test/, e2e/              unit/integration tests and Playwright specs
```

## Rendering model

- Marketing pages are **statically prerendered** for each locale at build time (336 pages). Cache Components is intentionally off; see `docs/DECISION_LOG.md`.
- Anything that reads the session or live data sets `export const dynamic = "force-dynamic"`: the dashboard, booking, checkout, login and signup.
- Because public pages are static, the shared header cannot read the session. It reads a non-secret hint cookie (`signed_in=1`) on the client to switch "Sign in" to "Dashboard". The hint decides only which link is shown; every protected page checks the real session on the server.

## Interactive pieces

The homepage gallery, first-session picker, service tabs, year-by-year path, college map and cost explorer, the header contact panel and phone menu, the college explorer and the four planning tools are client components. They take plain data as props from the server page and keep their state in the browser; none of them calls the server. The map and the cost explorer read the same generated college data as the explorer, so a figure cannot differ between them.

Each of these is rendered through `Island` (`src/components/site/Island.tsx`), which normally adds nothing. In a build made with `PREVIEW_ISLANDS=1` it also writes the component's name and props on a wrapper element. `scripts/preview/build-preview.mjs` uses that to produce one self-contained HTML file: it crawls the running demo site, removes the site's scripts, embeds styles, fonts and images, and bundles the same components with esbuild (with small stand-ins for `next/image`, `next/link`, `next/navigation` and the signed-in hint) so they work offline. Booking, sign-in, forms and payments are not in the file; it says so when one is pressed. Never set `PREVIEW_ISLANDS` on a deployment: it only adds weight to every page.

## Photographs

Campus photographs are stored in `public/images/campus/` and listed in `src/data/campus-photos.json` with the title, author, licence and source page of each. `heroPhoto()` and the college pages read that list and show nothing when a college has no entry, so a missing photograph never breaks a page. `/photo-credits` is generated from the same list.

## Request flow

```
Browser ── GET /pricing ──▶ proxy.ts ── 307 ──▶ /en/pricing (static HTML from the build)

Browser ── form submit ──▶ Server Action
                             1. rate limit (DB-backed)
                             2. zod validation
                             3. session lookup → user
                             4. authorization: can(viewer, relation, permission)
                             5. database write (+ audit log entry)
                             6. revalidate / redirect, or return an error code
                           error codes are translated on the client from dict.app.errors

Stripe ── POST /api/stripe/webhook ──▶ verify signature ──▶ record event id (idempotency)
                                        ──▶ fulfillOrder(): order → paid, enrollment created, receipt email
```

## Rules that keep the system safe

1. **Every export of a `"use server"` file is a public endpoint.** Helpers that take trusted arguments (user ids, prices) live in non-action modules: `src/server/booking.ts`, `src/server/invites.ts`, `src/server/form.ts`, `src/server/payments.ts`, `src/server/log.ts`.
2. **Authorization is one pure function.** `can(viewer, relation, permission)` in `src/server/authz.ts` holds the whole permission matrix and is unit-tested. Pages and actions call it; they never re-implement role checks. A denied request returns 404 (not 403) and writes an `authz.denied` audit entry.
3. **Prices come from the server.** Checkout receives a package slug and looks the amount up in `src/data/pricing.ts`. The browser never sends a price.
4. **Checkout fails closed.** `resolvePaymentMode()` in `src/server/payments.ts` returns one of four modes. On a preview build: `demo` (no key; a labelled page that moves no money) or `stripe-test` (test key). On a production build (`NEXT_PUBLIC_SITE_STAGE=production`) the only mode that sells anything is `stripe-live`, which needs a live key **and** `ALLOW_LIVE_PAYMENTS=true` **and** `pricingStatus.approved`. Everything else is `closed`: the checkout page says purchases are not open yet. A public site can therefore never hand out sessions through the demo or a test card.
5. **The webhook trusts nothing but the signature and its own order row.** A paid event fulfils an order only if the provider, the checkout session id and the amount and currency all match what the server stored when it created the checkout. A full refund cancels the enrollment; a partial refund is logged for a person to handle.
6. **Test switches work only in a sandbox.** `SEED_DEMO`, `DISABLE_RATE_LIMITS` and `INSECURE_COOKIES` are ignored unless the build is a preview **and** no `DATABASE_URL` is set, so they cannot weaken a deployment that holds real data.
7. **Family links need the right person's agreement.** An invitation is bound to the email address and role it was sent to. The invitee is shown who is asking and what that person will be able to see, and must tick a box; a parent's acceptance is recorded as guardian consent. See `src/server/invites.ts`.
8. **Errors are logged without personal data.** `logError()` strips SQL parameters and driver detail (which quote emails, birth dates and essay text) before anything reaches the log.
9. **Student-owned writing.** Only the student account can create an essay version. Mentors can comment; nobody else can edit the text.
10. **In SQL subqueries, write table-qualified column names literally** (`"essays"."id"`). Drizzle renders `${schema.table.column}` without the table name inside a `sql` template, which silently compares a column with itself.

## Roles

| Role | Sees | Can change |
| --- | --- | --- |
| Student | Own workspace | Tasks, essays (own text), scores, activities, messages; chooses whether parents can read each essay |
| Parent / guardian | Linked students: tasks, scores, activities, session notes, reports, messages; essay titles; essay text only if the student shared it | Messages, billing, inviting a student |
| Mentor | Assigned students | Tasks, essay feedback, session notes, progress reports, messages, own availability and meeting link |
| Administrator (a mentor with `isAdmin`) | Everything a mentor sees, for all students, plus users, bookings, orders, contact and privacy requests, email outbox, audit log | Assign mentors, disable accounts, mark requests handled |

## Booking

- Mentors define weekly availability in their own time zone. Open times are generated from those rules, minus confirmed bookings, with a minimum notice period and a booking horizon.
- A booking runs inside a transaction that takes a per-mentor advisory lock, re-checks the time, then inserts. A partial unique index on `(mentor_id, starts_at) where status = 'confirmed'` is the last line of defence against double booking.
- Each booking has a random manage token (stored hashed) for rescheduling and cancelling without an account, and a downloadable calendar file.
- Paid sessions require an active enrollment with sessions left; sessions already scheduled count against the allowance.
- `GET /api/cron/reminders` (bearer `CRON_SECRET`) sends day-before reminders once per booking.

## Internationalization

See `docs/LOCALIZATION.md`. In short: `[locale]` route segment, dictionaries deep-merged over English, `hreflang` alternates and a per-locale sitemap, CJK-specific typography rules, and a structure checker (`npm run i18n:check`).

## What is deliberately not here yet

Video calling (mentors paste their own meeting link), file uploads, real-time chat, calendar sync with Google or Outlook, subscriptions with automatic renewal, analytics scripts, and an editing interface for content. See `docs/ROADMAP.md`.
