# Testing report

Last run: 2026-12-24, on the committed code (after the fourth round on the "Blue Hour" design described under "Manual review"), in a Linux container with Chromium.

## Summary

| Check | Result | Command |
| --- | --- | --- |
| Type check (TypeScript strict) | Pass | `npm run typecheck` |
| Lint | Pass, 0 warnings | `npm run lint` |
| Unit and integration tests | **85 of 85 pass** (8 files) | `npm test` |
| Translation structure | Pass | `npm run i18n:check` |
| Production build | Pass | `npm run build` |
| Browser tests | **31 of 31 pass** | `npm run e2e` |
| Automated accessibility audit | 0 failures on 35 page types, at 1280 and 390 pixels wide; 0 failures on the dashboard and account page of every signed-in role at both widths; 0 failures on the four design-study pages at both widths | `npm run a11y`; `node scripts/a11y.mjs http://localhost:3100 /directions /directions/cinematic /directions/editorial /directions/bold` |
| Keyboard, reduced-motion and no-JavaScript checks | 9 of 9 pass | `node scripts/keyboard-check.mjs` |
| Craft check | 420 page views (35 pages, three languages, at 320, 390, 768 and 1440 pixels): 0 broken words or figures, 0 lopsided columns, 0 tiny text, 0 over-long lines, 0 console errors | `npm run craft` |
| One-file offline preview | 124 of 124 checks pass, opened from disk at 1440, 700 and 390 pixels and inside a sandboxed frame; no network requests, no console errors | `npm run preview:test` |
| Sideways overflow sweep | 0 of 264 page views (22 pages, three languages, at 320, 390, 768 and 1440 pixels) | a script kept outside the repository |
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

Booking, rescheduling and cancelling a consultation; a taken time disappears for the next visitor; form validation and consent; the confirmation email is recorded; the dashboard requires sign-in; under-13 and under-18 sign-up rules; wrong passwords; sign-up, sign-out, sign-in; password reset; the header's signed-in state; a parent inviting a student with the consent step and the wrong-address refusal; an administrator erasing an account; checkout requires sign-in; a demo purchase gives the student sessions; a cancelled payment creates nothing; the price cannot be changed from the browser; what each role sees; one family cannot open another's records; mentor availability and the audit trail. On the homepage: each founder's phone and email links and the header contact panel (opens, closes with Escape); choosing a trial lesson carries through to the booking form; the service tabs, the college map (through its keyboard-friendly list) and the cost explorer respond; the Chinese and Korean homepages load with the right language and the first-session link. Each of the three design studies returns 200, is marked `noindex`, shows the headline, the independence line, the "design preview" label, the booking link and the photo-credits link, carries the founders' places and scores from the live data, has no console errors and does not scroll sideways at 1440 or 390 pixels; the live homepage and the sitemap do not link to them. A missing page returns a clean "not found" screen with no failed background requests, and the language links keep the visitor on the same page and remember the choice.

## Manual review

- **Layout:** every public page and each dashboard role was screenshotted at 1440 and 390 pixels and read. A scripted sweep checked all pages in all three languages for horizontal overflow at 320, 390, 768 and 1440 pixels.
- **Redesign pass (December 2026):** after the move to the white, evergreen-and-amber design, every public page type was captured again at 1440 and 390 pixels in English, and the homepage and eight key pages in Chinese and Korean at both widths, with no console errors and no sideways overflow. Problems found by reading the captures and fixed: a secondary button that was invisible on light page headers; founders' email addresses wrapping in a three-column grid; cost rows too cramped on phones; the mentors chip covering the top of the hero photograph on phones; black buttons left over from the old design in the dashboards and tools. The accessibility audit found and we fixed: the logo link and cost rows had accessible names that did not match their visible text, and the scrolling list of colleges was not reachable by keyboard under reduced motion.
- **Design pass (20 December 2026):** the homepage, the founders page, a founder profile, pricing and the College Explorer were captured with the Playwright CLI at 1440 and 390 pixels before any change, then again after each of three rounds of fixes, and read against the checklists in the design skills under `.claude/skills/`. The homepage, pricing and founder pages were also read in Chinese and Korean at both widths. Impeccable's detector was run on the five English pages at both widths after each round. What it found and we fixed: the word "Admissions" in the logo set below 10 pixels, text lines of 100 to 120 characters in section introductions and fine print, and placeholder text below the contrast minimum. Two kinds of report remain on every page and were judged not to be faults: the map of the United States counted as "an illustration assembled from shapes" (it is a data map), and the "Skip to content" link counted as shifting the layout on hover (it is positioned off-screen until focused). Problems found by eye and fixed are listed in `docs/DECISION_LOG.md`, entries 39 to 41; they include headlines in all three languages being set with no line spacing by a size utility, one founder's test score printed twice in a row on their profile, the selected income range being cut off at the edge of a phone screen, and the college name over the hero photograph being hard to read on phones.
- **Homepage critique and three design studies (20 December 2026):** Impeccable's critique of the current homepage was run as two independent passes, a design review and the detector. Usability score 22 of 32 (two of the ten heuristics do not apply to a marketing page); 57 findings, none critical, 13 high (6 of them judged against a studio-level bar and not usability defects), 27 medium, 17 low. The detector reported nothing in the homepage source and two items on the rendered page, both false positives (the data map and the skip link, as before); its live overlay could not load because the site's own Content-Security-Policy blocks injected scripts. The full report is saved by Impeccable under `.impeccable/critique/`, which is not committed. The three studies at `/directions` were then built and checked on a production build:
  - *Captures:* each study was captured with the Playwright CLI at 1440 by 900 and 390 by 844 pixels at double density, at eight to ten scroll positions, and read. First screens were also read at 1366 by 700, 360 by 680 and 320 by 640.
  - *Sideways overflow:* none at 320, 360, 390, 768, 1024 and 1440 pixels, with and without reduced motion. The sweep found and we fixed a header button that pushed study B 11 pixels wide on phones, a headline 2 to 6 pixels too wide at 360 and 320 pixels, and an opening zoom that widened the page by 10 pixels on desktop while it played.
  - *Reduced motion:* full-page captures with reduced motion requested show every section complete and still; the pinned scenes become ordinary stacked sections. The repository's own keyboard, reduced-motion and no-JavaScript script still passes 9 of 9 on the live pages.
  - *Keyboard:* tabbing through each study reaches the skip link first and every one of its 17 or 18 stops shows a focus ring on screen.
  - *Phone speed* (390-pixel viewport at triple density, processor slowed four times, 1.6 Mbit/s with 150 ms delay, local server): first-load transfer 479 KB for A, 435 KB for B and 315 KB for C, against 956 KB for the current homepage measured the same way. Largest contentful paint 1.3 s (A), 2.5 s (B), 1.9 s (C). Cumulative layout shift 0.04 (A), 0.00 (B), 0.00 (C); A's was 0.14 until its phone layout was changed so that web fonts arriving no longer move the headline. No study ships an animation library; all three load the same 149 KB of framework JavaScript as any page.
  - *First screen:* Impeccable's first-viewport check passes for the headline and the booking button on all three at 1440 and 390 pixels. It first failed because the booking button faded in up to 1.7 seconds after the page appeared; the button is now fully visible within about half a second. One failure remains on A and B and is not a fault (see `docs/KNOWN_ISSUES.md`).
  - *Detector:* no findings in `src/app/directions/`.
  - *Found on the way:* one booking test ("blocks overlapping times") failed for about half an hour each day, because it booked "the fifth open time" and then expected another time straight after it, and at that hour the fifth was the last of the day. It now picks a time that has one after it; the assertions are unchanged.
  - *Not done:* Firefox, Safari and real phones; Chinese and Korean; a screen-reader pass.
- **"Blue Hour" redesign across the whole site (20 December 2026):** a founder chose study A, and every page was rebuilt in it: night ground, bone text, one lamp-yellow accent, condensed capital headlines, photographs held dark behind titles, lists as rows under hairlines.
  - *Captures:* 56 pages (every public page type in English, eight key pages each in Chinese and Korean, the three dashboard roles and two staff pages) were captured with the Playwright CLI at 1440 and 390 pixels wide, double density, full length, before any change and again on the final build, and read side by side and against the study. Found by reading and fixed: the suggested package printed in dark text on a dark card; cue lines of the pinned founders scene hidden under the header; place names too wide for that scene in Chinese and Korean; a six-figure cost wrapping onto two lines on college profiles; three columns of college facts overlapping on phones; arrows and tick marks typed as characters where the rest of the site draws them.
  - *Sideways overflow:* the first sweep found 5 of 264 page views scrolling sideways at 320 pixels, all from one long word in a condensed headline. Headlines may now break inside a word as a last resort and step down in size below 360 pixels. The sweep on the final build finds none.
  - *Accessibility:* the audit found one contrast failure, in the readiness tool's result panel, which was fixed. Final result as in the summary table.
  - *Layout shift:* pages with a photograph behind the title measured a cumulative layout shift of 0.157 because the headline re-wrapped when its font arrived. The fallback font is now matched to the headline face's width, and the same pages measure 0.00.
  - *Phone speed* (390-pixel viewport at triple density, processor slowed four times, 1.6 Mbit/s with 150 ms delay, local server, so real networks will be slower): see the table below.
  - *Detector and first screen:* Impeccable's detector reports nothing in `src/app` and `src/components`. Its first-viewport check passes for the headline and the booking button on the homepage at 390 by 844 and 1440 by 900; its "longest empty stretch" check fails there for the reason given in `docs/KNOWN_ISSUES.md`.
  - *Offline preview:* its first run on the redesign failed: the phone menu had begun importing the brand settings, which read the environment, and the preview file has none, so none of the interactive parts started. The menu now receives the name as text. The preview's own test read headlines the way the browser draws them, in capitals, and now reads the words as written.
  - *Not done:* Firefox, Safari and real phones; a screen-reader pass; a fluent reader's view of the Korean and Chinese headline faces.

  | Page (phone, slowed as above) | Largest contentful paint | Layout shift | First-load transfer |
  | --- | --- | --- | --- |
  | Homepage, English | 2.8 s | 0.00 | 534 KB |
  | Homepage, Korean | 3.1 s | 0.00 | 584 KB |
  | Homepage, Chinese | 3.5 s | 0.02 | 660 KB |
  | Services | 2.3 s | 0.00 | 440 KB |
  | About | 2.3 s | 0.00 | 466 KB |
  | College profile | 2.0 s | 0.00 | 439 KB |
  | Pricing | 1.1 s | 0.00 | 339 KB |
  | Founder profile | 1.0 s | 0.00 | 363 KB |

  The homepage before the redesign transferred 956 KB measured the same way. The Chinese and Korean homepages are slower than the English one because each also loads its own headline face (about 110 KB for Chinese, 32 KB for Korean, on the first screen).
- **Second round on Blue Hour (22 to 23 December 2026):** the finished site was read again screen by screen (the homepage at full size, eleven interior pages in columns) and its weakest moments fixed; `docs/DECISION_LOG.md`, entries 55 to 61, says what changed and why.
  - *Found by reading:* ten homepage scenes in a row opening the same way, with no picture between the opening and the close; "ACCOUNTABLE" broken across two lines and "3 LANGUAGES" wrapped; an empty column under the admit-rate figure and under the questions' title; the still version of the founders scene using a third of a wide screen; group names and service names at the same size on the services page; Latin figures set thin inside Korean and Chinese headlines.
  - *Found while checking the fixes:* the progress hairline was switched off by a rule placed after it; the bar turned grey over the sheet of bone; the still founders layout left a gap between score and name. All fixed.
  - *Captures:* the same 56 pages as before were captured again with the Playwright CLI at 1440 and 390 pixels and compared with the previous round. Moving frames of the pinned scene and of both wide shots opening were read at 1440 by 900.
  - *Results on the final build:* as in the summary table. The accessibility audit was also run on the Chinese and Korean homepage, pricing and services pages (0 failures), including the sheet of bone, where the deepened lamp colour measures 6:1.
  - *Phone speed* (same slowed profile as the table below): English homepage 2.8 s and 536 KB on first load, Korean 3.0 s and 586 KB, Chinese 2.9 s and 662 KB, services 2.3 s, pricing 1.1 s, founder profile 1.0 s, college profile 2.0 s; layout shift 0.02 or less everywhere. Scrolling the whole English homepage now transfers 1,221 KB against 1,054 KB before, because of the two wide shots, which load only when reached.
  - *Detector:* Impeccable reports nothing in `src/app` and `src/components`.
  - *Not done:* Firefox, Safari and real phones (the answers that open downward and the scroll-linked effects were seen in Chromium only); a screen-reader pass; a fluent reader's view.
- **Third round: measured (23 December 2026).** A script was written to measure what reading screenshots at two widths misses, and is now `npm run craft` (`docs/DECISION_LOG.md`, entries 62 to 68).
  - *First run, on the round-two site* (408 page views): 16 words or figures broken across lines in headlines and 4 lopsided two-column layouts. Examples: "ACCOUNTABLE", "EXTRACURRICULAR" and three words of the comparison table split at 768 pixels; the SAT range "1500–1570" on two lines in the map card at 390; "10,665" split at 320 on college profiles; a Korean phrase split in the comparison table. 90 small tap targets, the smallest 18 pixels tall (sign-in and password links, back links, licence and source links).
  - *After the fixes:* as in the summary table. The 42 tap targets it still lists are explained in `docs/KNOWN_ISSUES.md`.
  - *Found on the way:* the list of tuition figures on a public university's profile was invalid markup (a wrapper inside the list), which the standard audit had never met because it only opened a private university. Fixed, and `/en/colleges/ucla` is now in the audit (35 pages). One of this round's own changes pushed a phrase off the side of the readiness tool at phone widths; the overflow sweep caught it before it was committed.
  - *Pages read at full size for the first time and reworked:* the guide article and the contact page. Booking, FAQ, how-it-works, checkout and sign-in were read and left as they were apart from the sweep's fixes.
  - *Phone speed* (same slowed profile as before; each page loaded twice and the second run taken, so images were already encoded): see the table below. The opening photograph on the homepage went from 92 KB at low priority to 26 KB at high priority.
  - *Image quality:* the homepage opening was captured at double density and compared at native resolution before and after the change of format and quality: no banding in the sky and no loss of detail that can be seen under the darkening.
  - *Not done:* Firefox, Safari and real phones; a screen-reader pass; a fluent reader's view.

  | Page (phone, slowed) | Largest paint, round two | Largest paint, now | First load, round two | First load, now |
  | --- | --- | --- | --- | --- |
  | Homepage, English | 2.8 s | 1.6 s | 536 KB | 459 KB |
  | Homepage, Korean | 3.0 s | 2.0 s | 586 KB | 509 KB |
  | Homepage, Chinese | 2.9 s | 2.1 s | 662 KB | 585 KB |
  | Services | 2.3 s | 1.1 s | 441 KB | 376 KB |
  | College profile | 2.0 s | 1.1 s | 440 KB | 391 KB |
  | Pricing | 1.1 s | 1.1 s | 340 KB | 340 KB |
  | Founder profile | 1.0 s | 1.0 s | 365 KB | 359 KB |

  Scrolling the whole English homepage transfers 873 KB, against 1,221 KB in round two.
- **Fourth round: the narrative pages (24 December 2026).** The seven pages built from content blocks were given a form per kind of block and one wide shot each on the five longer ones (`docs/DECISION_LOG.md`, entries 69 to 72).
  - *Read:* each of the seven at 1440 and 390 pixels in English; the about page in Chinese and the international page in Korean at both widths; three Chinese pages on a phone after the line-breaking change.
  - *Found by reading:* in Chinese on a phone, a full stop and a comma each alone on a line in two headlines of the about page, one of them the page's title. Cause and fix are in entry 71. The craft check was extended to look for a headline line that is only punctuation; run against the old rule re-created in the browser it reports both, and against the new one none.
  - *Found by the craft check:* one of this round's new headlines ("manufactured") broke inside the word at 320 pixels. Fixed before commit.
  - *Results on the final build:* as in the summary table; the accessibility audit was also run on eight Chinese and Korean pages at 1280 pixels and three at 390, 0 failures.
  - *Not done:* a fluent reader's view of where Chinese headlines now break; Firefox, Safari and real phones; a screen-reader pass.
- **Chinese and Korean typography:** headline wrapping and font weight were corrected after review (no mid-word breaks in Chinese; smaller headline sizes for both).
- **Performance:** current figures are in the table above. No third-party requests. Lighthouse was not run; do it on the deployed site.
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
| The founders' phone numbers and email addresses | They are links to real people; nothing was dialled or sent | Each founder taps their own number and address on a phone |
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

```bash
npm run craft
```

The offline preview has its own build and test; see "One-file offline preview" in `README.md`.

To audit signed-in pages, set `LOGIN` to a demo account, for example `LOGIN=student@trailmark.test node scripts/a11y.mjs http://localhost:3100 /en/dashboard`. For the phone layout add `WIDTH=390`. Screenshots: `node scripts/shots.mjs` (see the header of the file).
