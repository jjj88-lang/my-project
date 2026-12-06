# Testing report

Last run: 2026-12-06, on the committed code, in a Linux container with Chromium.

## Summary

| Check | Result | Command |
| --- | --- | --- |
| Type check (TypeScript strict) | Pass | `npm run typecheck` |
| Lint | Pass, 0 warnings | `npm run lint` |
| Unit and integration tests | **85 of 85 pass** (8 files) | `npm test` |
| Translation structure | Pass | `npm run i18n:check` |
| Production build | Pass | `npm run build` |
| Browser tests | **23 of 23 pass** | `npm run e2e` |
| Automated accessibility audit | 0 failures on 33 page types, at 1280 and 390 pixels wide, plus every signed-in role | `npm run a11y` |
| Keyboard, reduced-motion and no-JavaScript checks | 9 of 9 pass | `node scripts/keyboard-check.mjs` |
| Dependency audit | 0 known vulnerabilities | `npm audit --omit=dev` |

The browser, accessibility and keyboard checks run against `npm run start:e2e` (a production build with an in-memory database, demo accounts, and rate limits off).

## What the automated tests cover

**Unit and integration (Vitest, real SQL on an in-memory Postgres engine)**

- *Permissions:* the full role-by-permission table; a parent sees essay text only when the student shared it; unrelated families see nothing.
- *Time and slots:* open times from weekly rules across time zones and daylight-saving changes; minimum notice; booking horizon.
- *Booking:* two people cannot take the same time; a cancelled time reopens; reminders are sent once; calendar files are valid; simultaneous requests cannot take more sessions than were paid for; a cancelled or refunded program cannot be booked against.
- *Payments:* the amount comes from the server; fulfilment is idempotent when a webhook is redelivered; a payment with the wrong amount or checkout session is ignored; a full refund cancels the enrollment and a partial refund does not; unsigned webhooks are rejected; the payment-mode table (a production build never offers demo or test payments).
- *Accounts and invitations:* password hashing; under-13 refusal; an invented invitation value does not skip the guardian email; an invitation cannot be used by a different address or role; consent is required; linking happens exactly once and records guardian consent; only the addressed account links at sign-in.
- *Security helpers:* form validation and bot trap; rate limiting; the client address is taken from the trusted end of the forwarding header; reset and invitation links are removed from stored emails; database errors are logged without personal data.
- *Privacy:* erasing a student removes their work and leaves other families untouched; erasing a buyer keeps the payment record without a name; staff accounts are refused; retention removes what has expired and keeps what is current.
- *Data and content:* every college record has plausible values, a source, a year and a retrieval date; nothing is invented; all three languages have the same structure, placeholders and numbers; no banned claims ("guarantee" and similar) appear.

**Browser (Playwright, Chromium)**

Booking, rescheduling and cancelling a consultation; a taken time disappears for the next visitor; form validation and consent; the confirmation email is recorded; the dashboard requires sign-in; under-13 and under-18 sign-up rules; wrong passwords; sign-up, sign-out, sign-in; password reset; the header's signed-in state; a parent inviting a student with the consent step and the wrong-address refusal; an administrator erasing an account; checkout requires sign-in; a demo purchase gives the student sessions; a cancelled payment creates nothing; the price cannot be changed from the browser; what each role sees; one family cannot open another's records; mentor availability and the audit trail. A missing page returns a clean "not found" screen with no failed background requests, and the language links keep the visitor on the same page and remember the choice.

## Manual review

- **Layout:** every public page and each dashboard role was screenshotted at 1440 and 390 pixels and read. A scripted sweep checked all pages in all three languages for horizontal overflow at 320, 390, 768 and 1440 pixels.
- **Chinese and Korean typography:** headline wrapping and font weight were corrected after review (no mid-word breaks in Chinese; smaller headline sizes for both).
- **Performance** (phone-sized viewport, local server, so timings flatter the result): pages transfer about 300 to 360 KB in total (about 165 KB JavaScript, 85 KB fonts, 13 KB CSS, 14 to 39 KB HTML). Cumulative layout shift is 0.00. No third-party requests. Lighthouse was not run; do it on the deployed site.
- **Final screenshot pass:** found that the language links on a "not found" page under colleges, services, guides, founders or legal pages triggered a background redirect loop (the visitor saw nothing wrong; the browser logged errors). The language links are now ordinary links, and a browser test covers it.
- **Independent reviews:** one security review and one content-honesty review were carried out by separate automated reviewers with no access to the build's reasoning. The security review found eleven problems, all fixed with tests (listed in `docs/KNOWN_ISSUES.md`). The content review led to about forty wording changes in each language, removing claims the business cannot support yet.

## Not tested

Be clear about these before relying on the results above.

| Not tested | Why | Do this before launch |
| --- | --- | --- |
| Real Stripe payments, including the hosted checkout page and real webhook delivery | No Stripe account or keys exist | Test-mode purchase, refund and failed payment against Stripe |
| Real email delivery, spam placement, rendering in mail apps | No email provider configured | Send every email type in each language |
| Firefox, Safari, real iOS and Android devices | Only Chromium was available | Run the browser suite on all three engines; check by hand on phones |
| Screen readers (VoiceOver, NVDA, TalkBack) | Needs a person | A full pass on booking, sign-up, checkout and the student workspace |
| Hosted Postgres and several server instances | Tests use the embedded engine | Run the suite against the staging database |
| Load and abuse at volume | Out of scope for a preview | Light load test of booking and sign-in |
| Reachability and speed from China and Korea | Needs testing from those networks | Test from both |
| Penetration testing | Needs a professional | Commission before taking payments |
| Fluent-reader review of Chinese and Korean | Needs fluent readers | See `docs/LOCALIZATION.md` |
| Legal review of every policy and claim | Needs a lawyer | See `docs/LAUNCH_CHECKLIST.md` |

## Running everything

```bash
npm run lint && npm run typecheck && npm test && npm run i18n:check && npm run build
```

```bash
npm run start:e2e
```

In a second terminal:

```bash
npm run e2e
```

```bash
npm run a11y
```

```bash
node scripts/keyboard-check.mjs
```

To audit signed-in pages, set `LOGIN` to a demo account, for example `LOGIN=student@trailmark.test node scripts/a11y.mjs http://localhost:3100 /en/dashboard`. For the phone layout add `WIDTH=390`. Screenshots: `node scripts/shots.mjs` (see the header of the file).
