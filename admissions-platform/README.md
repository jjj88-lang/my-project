# Trailmark Admissions

A trilingual college-admissions mentoring site and platform, built for three first-year Cornell students who applied to college in the 2025–26 cycle.

> We just went through it. Now we're here to guide you through it.

**Status: a working preview. Not launched, not deployed, not legally reviewed.** The founders chose the name, but it has not been cleared by a trademark attorney. The prices, the legal pages and the Chinese and Korean translations are drafts awaiting the founders, a lawyer and fluent reviewers. No domain, hosting or payment account exists. Read [`docs/LAUNCH_CHECKLIST.md`](docs/LAUNCH_CHECKLIST.md) before showing this to a real family.

Trailmark Admissions is an independent business. It is not affiliated with, sponsored by or endorsed by Cornell University or any other college or university.

## What is here

- **Public site** in English, Simplified Chinese and Korean: home, about, founders, methodology, 16 services, pricing, how it works, pages for parents, students and international families, FAQ, contact, eight guides and six legal documents. Each founder's phone number and email address are on the site at their request.
- **Homepage** in the "Blue Hour" look: a photograph held behind a title card, a scene that plays the three founders as the page scrolls (CSS only, with a still layout for reduced motion), then a picker for the complimentary first session (a planning call or a trial lesson), a price list, service tabs, a year-by-year path, a map of the 44 colleges and a cost-by-family-income explorer. The map and the cost explorer use the same federal data as the college explorer.
- **Campus photographs** from Wikimedia Commons under free licences, each credited on the photo credits page (`/photo-credits`).
- **College explorer**: 44 selective U.S. colleges with admit rates, score ranges, costs, net price by income, outcomes and side-by-side comparison. Every figure comes from the U.S. Department of Education, with its year and retrieval date. Missing values say "Not published".
- **Free planning tools**: readiness checklist, four-year timeline, score planner, application checklist.
- **Booking**: the complimentary first session and paid sessions against mentors' real availability, with time zones, calendar files, rescheduling and reminders.
- **Accounts and dashboards** for students, parents, mentors and administrators: tasks, essays with version history and mentor feedback, scores, activities, session notes, progress reports, messages, billing, an audit log, data export and account erasure.
- **Payments**: Stripe Checkout in test mode, or a labelled demo checkout when no key is set. Live payments are off until prices are approved.

## Run it

Requires Node.js 22 or newer. Nothing else: with no configuration the app uses an embedded database, records emails instead of sending them, and takes no real payments.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000.

To explore with sample accounts, build and start the demo:

```bash
npm run build
```

```bash
npm run start:demo
```

| Demo account | Role |
| --- | --- |
| `justin@trailmark.test` | Mentor and administrator |
| `taiyo@trailmark.test`, `brian@trailmark.test` | Mentors |
| `parent@trailmark.test` | Parent, linked to the demo student |
| `student@trailmark.test` | Student |

Password for all of them: `trailmark-demo-2026`. These accounts are invented, exist only when `SEED_DEMO=1` on an empty embedded database, and cannot be created on a production build.

## Check it

```bash
npm run lint && npm run typecheck && npm test && npm run i18n:check && npm run build
```

Browser tests, the accessibility audit, the keyboard checks and the craft check run against a test server:

```bash
npm run start:e2e
```

Then, in a second terminal:

```bash
npm run e2e
```

```bash
npm run a11y
```

```bash
node scripts/keyboard-check.mjs
```

```bash
npm run craft
```

The craft check opens every public page in three languages at four widths and reports words or figures broken across lines, lopsided columns, tiny text and over-long lines.

Results of the last full run are in [`docs/TESTING_REPORT.md`](docs/TESTING_REPORT.md).

## Other commands

| Command | What it does |
| --- | --- |
| `npm run import-colleges` | Refreshes college data from the federal APIs (set `SCORECARD_API_KEY`) |
| `npm run db:generate` | Writes a migration after a schema change |
| `npm run db:migrate` | Applies migrations to `DATABASE_URL` |
| `npm run create-admin` | Creates a mentor/administrator account (see the deployment guide) |
| `npm run build-map` | Rebuilds the map outline used on the homepage |
| `node scripts/shots.mjs` | Takes screenshots of pages at several widths |

### One-file offline preview

To show the site to someone without running it, build one HTML file that holds every public page in all three languages, the sample dashboards, and working copies of the homepage tools, the college explorer and the planning tools. Booking, sign-in and payments are not in it.

```bash
PREVIEW_ISLANDS=1 npm run build
```

```bash
PREVIEW_ISLANDS=1 npm run start:e2e
```

Then, in a second terminal:

```bash
npm run preview:file -- http://localhost:3100 Trailmark_site_preview.html
```

```bash
npm run preview:test -- Trailmark_site_preview.html
```

`PREVIEW_ISLANDS=1` is only for this. Rebuild without it before running the browser tests or deploying.

## Layout

```
src/
  app/[locale]/     pages, one folder per route
  app/api/          webhook, calendar file, scheduled job, export, health
  components/       site, home, colleges, tools, forms, dashboard, ui
  content/          all text: en/ is the source, zh/ and ko/ translate it
  data/             pricing, founders, services, generated college data
  i18n/             locale config and dictionary loader
  server/           database, auth, permissions, booking, payments, email, actions
  brand.config.ts   name, descriptor, contact details
  proxy.ts          locale redirects
drizzle/            SQL migrations
scripts/            data import, checks, screenshots, admin creation, offline preview
test/               unit and integration tests
e2e/                browser tests
docs/               everything below
```

## Documentation

| Document | Read it for |
| --- | --- |
| [`LAUNCH_CHECKLIST.md`](docs/LAUNCH_CHECKLIST.md) | What must happen before real families use this |
| [`KNOWN_ISSUES.md`](docs/KNOWN_ISSUES.md) | What is not real, not built or not tested |
| [`PRODUCT_REQUIREMENTS.md`](docs/PRODUCT_REQUIREMENTS.md) | What was asked for and what was built |
| [`ARCHITECTURE.md`](docs/ARCHITECTURE.md) | How the system fits together and the rules that keep it safe |
| [`DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md) | Tables, deletion and retention |
| [`SECURITY.md`](docs/SECURITY.md) | Controls, known gaps, incident steps |
| [`PRIVACY_REQUIREMENTS.md`](docs/PRIVACY_REQUIREMENTS.md) | Data about minors, rights requests, questions for a lawyer |
| [`DATA_METHODOLOGY.md`](docs/DATA_METHODOLOGY.md) | Where college data comes from and how it is checked |
| [`LOCALIZATION.md`](docs/LOCALIZATION.md) | Translation status, voice decisions, adding a language |
| [`BRAND_GUIDELINES.md`](docs/BRAND_GUIDELINES.md) | Name status, voice, claims we may and may not make, visual system |
| [`TESTING_REPORT.md`](docs/TESTING_REPORT.md) | What was tested, results, and what was not tested |
| [`DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Environment variables, hosting, going live, operations |
| [`ROADMAP.md`](docs/ROADMAP.md) | Proposed next steps |
| [`DECISION_LOG.md`](docs/DECISION_LOG.md) | Why things are the way they are |

Company context, founder credentials, competitor research, pricing strategy, the financial model and the marketing plan are private and were delivered to the founders separately. They are not in this repository. Founder résumés are never committed.

## Rules for anyone changing this

- Never promise or imply admission, a scholarship or a score increase.
- Never add a fact about a founder, a college or a client that is not on record. Missing data stays missing.
- Never add a testimonial, a count of students helped or a result without real written consent.
- Never commit secrets, résumés or anything about a real student.
- Text lives in `src/content/`. Change English, Chinese and Korean together and run `npm run i18n:check`.
- This is Next.js 16. Read [`AGENTS.md`](AGENTS.md) and the docs bundled in `node_modules/next/dist/docs/` before touching framework code.
