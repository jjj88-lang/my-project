# Product requirements

Last updated: 2026-12-06

What the product is for, who it serves, and what was built against each requirement of the founding directive. Status words mean exactly this: **Built** = implemented and covered by tests or reviewed by hand; **Partial** = works with the limits stated; **Not built** = absent.

## Purpose

Help families get through U.S. college admissions with mentors who did it last year, at a price well below traditional consulting, without promising outcomes.

> We just went through it. Now we're here to guide you through it.

## Who it serves

| Audience | What they need | Where the site answers |
| --- | --- | --- |
| Parents of students in grades 8 to 12 | Trust, clarity on price and limits, visibility without hovering | Home, Parents, Pricing, Methodology, FAQ, parent dashboard |
| Students | Someone close to their age who has done this; a place to keep the work | Students, Founders, Tools, student workspace |
| International families (first focus: Korea; Chinese pages for parents who read Chinese) | The U.S. process explained, in their language where possible, with honest limits | International, Chinese and Korean sites, guide for international families |
| The founders as mentors | Bookings, student records, notes and reports in one place | Mentor dashboard, availability, admin |

## Principles the product must keep

1. Never guarantee or imply admission, scholarships or score gains.
2. Never invent a fact: about a founder, a college, a client or availability.
3. The student writes the student's essays.
4. Say what a service does not include, and what it costs, before asking for anything.
5. Collect as little as possible about minors, and show parents and students exactly who sees what.
6. Independent of every university; say so on every page.

## Public site

| Requirement | Status | Notes |
| --- | --- | --- |
| Home, About, Methodology, How it works, Parents, Students, International | Built | Three languages |
| Founders index and three profiles | Built | From résumés and founder notes; **each founder must confirm their page**. Brian has no photo and only Cornell listed |
| Services index and 16 service pages | Built | Each states what is and is not included and links to real packages and mentors |
| Transparent pricing with comparison to published market prices | Built | Prices are **proposed**; market references need re-checking |
| College explorer (44 colleges), profile pages, side-by-side comparison of up to four | Built | Federal data with source, year and retrieval date. Search; filter by Ivy League, public, private, liberal arts, saved; sort by admit rate, cost, net price, earnings or name. Deadlines not shown |
| Interactive Ivy League and highly selective list with cost and selectivity (Brian's request) | Built | Part of the explorer: filter "Ivy League", sort by admit rate or net price |
| Free tools: readiness checklist, four-year timeline, score planner, application checklist | Built | Progress saved in the browser only |
| Resources: eight guides | Built | Need founder review |
| FAQ, Contact, newsletter sign-up (double opt-in) | Built | Newsletter sending not built |
| Legal: privacy, terms, refunds, disclaimer, cookies, accessibility; privacy-request form; data methodology | Built as **drafts** | Need a lawyer |
| Search: titles, descriptions, canonical URLs, hreflang, sitemap, structured data, share images | Built | Blocked from indexing while in preview |
| Analytics | Not built | Plan only; see roadmap |
| Blog or content management | Not built | Guides are in code |

## Booking

| Requirement | Status | Notes |
| --- | --- | --- |
| Book a free 30-minute call with a chosen founder or the first available | Built | Times shown in the visitor's zone |
| Only real availability, entered by mentors; no double booking | Built | 12 hours' minimum notice, three weeks ahead. Transaction lock plus a unique index |
| Confirmation email, calendar file, reschedule and cancel by link up to 24 hours before | Built | Emails are recorded, not sent, until a provider is configured |
| Day-before reminder | Built | Needs the scheduled job |
| Paid sessions booked against a purchased allowance | Built | Cannot exceed what was paid for |
| Video meeting | Partial | Mentor pastes a link; no integration |

## Accounts and dashboards

| Requirement | Status | Notes |
| --- | --- | --- |
| Sign-up, sign-in, sign-out, password reset | Built | No email verification or two-factor yet |
| Roles: student, parent, mentor, administrator, enforced on the server | Built | One permission function, tested |
| Family linking by invitation with consent | Built | |
| Under-13 refusal; guardian email for under-18s; minors cannot buy | Built | Needs counsel's review |
| Student workspace: tasks, essays with numbered versions and mentor feedback, test scores, activities, session notes, progress reports, messages | Built | Plain text; no uploads |
| Parent dashboard: linked students, progress, reports, messages, billing; essays only if shared | Built | |
| Mentor dashboard: assigned students, bookings, notes, reports, availability, meeting link | Built | |
| Admin: users, mentor assignment, bookings, orders, contact and privacy requests, email outbox, audit log, account erasure | Built | Outside the demo, the only way to create a mentor also makes them an administrator |
| Account settings, language, time zone, data export | Built | |
| Notifications | Not built | |

## Payments

| Requirement | Status | Notes |
| --- | --- | --- |
| Stripe Checkout in test mode; signed webhooks; idempotent fulfilment | Built, **not exercised against Stripe** | No account exists |
| Demo checkout for previews with no keys | Built | Clearly labelled; preview builds only |
| Server-side prices; terms accepted and versioned per order | Built | |
| Refund handling | Partial | Full refunds from Stripe cancel the enrollment; partial refunds are manual; no refund button |
| Live payments | Off | Need approved prices, a live key and an explicit switch |
| Subscriptions | Not built | By decision |

## Quality requirements

| Requirement | Status | Evidence |
| --- | --- | --- |
| Accessibility target WCAG 2.2 AA | Partial | Automated audit and keyboard checks pass; no screen-reader pass (`docs/TESTING_REPORT.md`) |
| Responsive from 320 pixels up | Built | Overflow sweep in three languages |
| Reduced motion; readable without JavaScript | Built | Tested |
| Performance | Built | About 300 to 360 KB per page, no layout shift, no third parties. Lighthouse not run |
| Security | Partial | `docs/SECURITY.md` lists controls and gaps |
| Privacy for minors | Partial | `docs/PRIVACY_REQUIREMENTS.md`; needs counsel |
| Trilingual | Partial | Machine drafts awaiting fluent review |
| Tests | Built | 85 unit and integration, 23 browser |
| Documentation | Built | This folder |

## Out of scope for this build

Deployment, domains, purchases, trademark filing, live payments, real outreach and anything else that commits the founders or spends money. See `docs/LAUNCH_CHECKLIST.md`.
