# Deployment

Last updated: 2026-12-06

**Nothing has been deployed, purchased or registered.** No host, domain, database, Stripe account or email account exists for this project yet. This guide describes how to do it once the founders decide to. Read `docs/LAUNCH_CHECKLIST.md` first: several items there must be finished before real families use the site.

## Run it locally

Requires Node.js 22 or newer.

```bash
cd admissions-platform
```

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. With no configuration the app uses an embedded database in `.data/pglite`, records emails in the admin outbox instead of sending them, and offers a labelled demo checkout that moves no money.

To explore with sample accounts (three mentors, a parent and a student):

```bash
npm run build
```

```bash
npm run start:demo
```

Demo accounts and their shared password are listed in the README. They exist only when `SEED_DEMO=1` and the embedded database is empty.

## Environments

| | Preview (default) | Production |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_STAGE` | `preview` or unset | `production` |
| Preview ribbon | Shown | Hidden |
| Search engines | Blocked (`robots.txt` disallows everything, pages carry `noindex`) | Allowed |
| `APP_SECRET` | Falls back to a fixed development value | **Required**, 32+ random characters; the server refuses to start without it |
| Test switches (`SEED_DEMO`, `DISABLE_RATE_LIMITS`, `INSECURE_COOKIES`) | Honoured only when no `DATABASE_URL` is set | Ignored |
| Checkout | Labelled demo (no key) or Stripe test mode (test key) | **Closed** unless a live key, `ALLOW_LIVE_PAYMENTS=true` and approved prices are all present |
| Stored copies of emails (admin outbox) | Full text | Sign-in, reset and invitation links removed |

`NEXT_PUBLIC_*` values are fixed when you run `npm run build`. Change them, then rebuild.

## Environment variables

Copy `.env.example` to `.env.local` for local work. In hosting, set them in the provider's dashboard. **Never commit real values.**

| Variable | Needed for | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL`, `SITE_URL` | Canonical URLs, sitemap, share cards, links in emails, payment redirects | The public https address, no trailing slash |
| `NEXT_PUBLIC_SITE_STAGE` | Going live | `production` only at launch |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Showing a contact address | Leave empty until a company inbox exists; the site then shows the contact form only |
| `APP_SECRET` | Hashing IP addresses for audit and rate limits | `openssl rand -base64 48` |
| `DATABASE_URL` | Postgres | `postgres://user:pass@host:5432/db?sslmode=require` |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Card payments | **Test keys (`sk_test_…`) until prices and policies are approved** |
| `ALLOW_LIVE_PAYMENTS` | Real charges | A live key is used only when this is `true` **and** `pricingStatus.approved` is `true` in `src/data/pricing.ts`. Otherwise checkout stays closed |
| `TRUSTED_PROXY_HOPS` | Correct rate limiting | How many proxies you control sit in front of the app (default `1`). The app reads the caller's address that many entries from the right of `X-Forwarded-For`. Vercel, Render, Railway and Fly.io: leave at `1`. Behind an extra CDN such as Cloudflare: `2`. Set it too low and everyone shares one rate limit; too high and a caller can forge their address |
| `RESEND_API_KEY`, `EMAIL_FROM` | Sending email | Without them, email is recorded, not sent |
| `CRON_SECRET` | Day-before reminders and clean-up | Random string; the scheduler sends it as a bearer token. The same job enforces the retention periods in `docs/PRIVACY_REQUIREMENTS.md`: expired sessions and tokens, old rate-limit counters, email copies after 90 days, guest booking details, contact messages and audit entries after 12 months. **If the job is not scheduled, nothing is ever deleted** |
| `SCORECARD_API_KEY` | Refreshing college data | Only for the import script |

Never set `SEED_DEMO`, `DISABLE_RATE_LIMITS` or `INSECURE_COOKIES` on a real deployment. They exist for previews and automated tests, and the app ignores them on a production build or whenever `DATABASE_URL` is set.

A preview build with a real database (a staging site) also requires `APP_SECRET`.

## Recommended setup

Any host that runs a Node.js server works. The combination below has free or low-cost tiers and needs the least operations work. These are suggestions, not commitments; no accounts have been opened.

1. **Database:** a managed Postgres (Neon, Supabase, or the host's own). Pick a US region. Enable automated backups and point-in-time recovery. Create the database, then:

   ```bash
   DATABASE_URL="postgres://…" npm run db:migrate
   ```

2. **Application:** Vercel, Render, Railway or Fly.io. Root directory `admissions-platform`, build command `npm run build`, start command `npm run start`. Set the environment variables above. The embedded database must not be used on serverless hosts: always set `DATABASE_URL` there.

3. **Mentor accounts.** Run once per founder. `FOUNDER_SLUG` links the account to the public profile (`justin-jeon`, `taiyo-perlman`, `brian-lee`) so bookings made from that profile go to the right person:

   ```bash
   DATABASE_URL="postgres://…" ADMIN_EMAIL="…" ADMIN_NAME="…" ADMIN_PASSWORD="…" FOUNDER_SLUG="justin-jeon" ADMIN_TIMEZONE="America/New_York" npm run create-admin
   ```

   Each account is a mentor with administrator rights. Use a long unique password and a company email address. There is no screen for creating mentor accounts yet, and no way to create a mentor without administrator rights; see `docs/KNOWN_ISSUES.md`.

4. **Mentors enter real availability** under Dashboard → Availability, and paste their video meeting link. Until they do, the booking page shows no times. The site never invents availability.

5. **Email:** create a Resend account (or adapt `src/server/email.ts` to another provider), verify the sending domain with SPF and DKIM records, set `RESEND_API_KEY` and `EMAIL_FROM`. Send yourself a booking confirmation in each language.

6. **Stripe (test mode):** create the account, copy the test secret key, and add a webhook endpoint at `https://YOUR-DOMAIN/api/stripe/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired` and `charge.refunded`. Copy its signing secret to `STRIPE_WEBHOOK_SECRET`. Buy a package with test card `4242 4242 4242 4242` and confirm the enrollment appears. Stripe requires the account owner to be an adult with a US tax identity; see the launch checklist for who can hold it.

7. **Reminders and retention:** schedule an hourly request:

   ```bash
   curl -H "Authorization: Bearer $CRON_SECRET" https://YOUR-DOMAIN/api/cron/reminders
   ```

   Vercel Cron, GitHub Actions or the host's scheduler all work.

8. **Domain and HTTPS:** point the domain at the host. HTTPS is mandatory: session cookies are marked Secure in production and the app sends HSTS.

9. **Health check:** `GET /api/health` returns `{"ok":true}` when the app can reach the database.

## Going live

Only after every blocker in `docs/LAUNCH_CHECKLIST.md` is closed:

1. Set `pricingStatus.approved = true` in `src/data/pricing.ts` with the approved prices.
2. Set `NEXT_PUBLIC_SITE_STAGE=production` and a real `APP_SECRET`. Rebuild and deploy. From this point checkout is closed (the page says purchases are not open yet) until step 3 is complete; booking the free call keeps working.
3. Replace the Stripe test keys with live keys, point a live-mode webhook at `/api/stripe/webhook`, and set `ALLOW_LIVE_PAYMENTS=true`. Make one real purchase and refund it in full; confirm the order shows "Refunded" and its sessions can no longer be booked.
4. Submit `https://YOUR-DOMAIN/sitemap.xml` to Google Search Console and Bing Webmaster Tools. Add Naver and Baidu only if those markets are being pursued.

## Operations

- **Backups:** rely on the database provider's automated backups; test a restore before launch and quarterly after.
- **Migrations:** `npm run db:generate` after a schema change, review the SQL, commit it, run `npm run db:migrate` during deploy.
- **Logs:** application errors go to the host's log stream through `logError()`, which records a label, the error name, the database error code and constraint name, and removes SQL parameters and quoted values. Request bodies, passwords, tokens and essay text are not logged. Treat logs as confidential anyway.
- **Audit trail:** Dashboard → Admin shows sign-ins, denied access attempts, admin actions and payment events.
- **Rotating secrets:** changing `APP_SECRET` invalidates stored IP hashes (harmless) but not sessions. To sign everyone out, delete all rows in `sessions`.
- **Incident response and breach notification:** see `docs/SECURITY.md`.

## Before every release

```bash
npm run lint && npm run typecheck && npm test && npm run i18n:check && npm run build
```

Then, against the built app:

```bash
npm run e2e
```
