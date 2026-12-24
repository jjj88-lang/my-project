# Known issues and limits

Last updated: 2026-12-20

Everything here is true of the code as committed. Items that block a public launch are repeated in `docs/LAUNCH_CHECKLIST.md`.

## Not real yet

| Item | State |
| --- | --- |
| The business | No legal entity, bank account, domain, company email, hosting or Stripe account exists. Nothing has been purchased or registered |
| The name "Trailmark Admissions" | Chosen by the founders, not legally cleared. A preliminary screen found a near-identical registered mark (TRAILMARKE) in the education class; see `docs/BRAND_GUIDELINES.md`. No domain has been bought |
| Prices | Proposed, not approved (`pricingStatus.approved = false`). Every price on the site is labelled as proposed |
| Legal pages | Drafts written by the development team. Not reviewed by a lawyer. The footer and each page say so |
| Chinese and Korean | Machine drafts, not reviewed by fluent readers. The footer says so. Legal documents are English only |
| Availability | None. The booking page shows no times until a mentor enters real hours. Demo availability exists only in the demo seed |
| Email | Recorded in the admin outbox, not sent, until an email provider is configured |
| Payments | Demo checkout or Stripe test mode on preview builds; closed on production builds until live keys and approved prices exist. The Stripe path has been tested with constructed events, **never against Stripe itself**, because no keys exist |
| Reviews, testimonials, results | None exist and none are shown. The home page has no testimonial section on purpose |

## Content that needs a founder's eyes

- **Founder profiles** were written from résumés and the founders' notes. Each founder must read their own page and confirm every fact, including details such as hours volunteered, people trained, titles and scores.
- **Test scores are founder-reported and unverified.** They were updated on 7 December 2026 (Justin ACT 36; Taiyo and Brian SAT 1600) on a founder's word. Each founder should check the number on their profile against their official score report, and say whether any figure is a superscore, before the site is public.
- **Brian's admissions results** beyond Cornell were not supplied, so his profile lists only Cornell. His photo was not supplied, so his profile shows his published score in large type where a portrait would be.
- **Service commitments** on the site were proposed by the development team and are promises once published: replies within two business days, a concern answered within one business day, session summaries, monthly reports, rescheduling terms, a planned reduced-fee option. Keep only what the founders will actually do.
- **Guides** under `/resources` are general advice written from the founders' perspective. Each needs a founder to read and own it.
- **Competitor prices** on the pricing page were collected from search summaries on 2026-12-06 and must be opened and re-checked.
- **Published phone numbers and email addresses.** Each founder's phone number and cornell.edu address are on every page at the founders' request. They are personal student contacts: expect spam, and check whether the university allows its email accounts to be used for a business. A business inbox and number would be better before launch; they change in one file (`src/data/founders.ts`).
- **Essay wording.** At the founders' request the site now says "we help with essays" and no longer states that mentors never write a student's essay. The service described is unchanged (topic, structure, feedback, polish) and the draft terms still say the application is the student's. Colleges require applicants to certify their work is their own; have counsel read the essay pages and the terms together.
- **The complimentary first session** is offered to every new family with no limit in the booking flow. Nothing stops the same family booking twice; watch for it once real availability exists.
- **Campus photographs** are from Wikimedia Commons under free licences and are credited on `/photo-credits`. The licence and author for each were read from its Commons page; nobody has contacted the photographers. Showing a campus is not an endorsement by that university, and the disclaimer says so, but Cornell's and other universities' rules on commercial use of campus imagery have not been reviewed. Not every college has a photograph yet: 36 of the 44 did on 7 December 2026. The eight without one are Boston College, Illinois, Florida, Amherst, Williams, Swarthmore, Pomona and Wellesley; Wikimedia's download limits ended the run before their files arrived. A college without a photograph shows no picture, and the page headers that prefer a missing photograph fall back to one we have. Some are weaker than the rest and worth replacing: Yale (overcast, a car in the foreground), Brown (the building is partly behind trees), Princeton, Penn and Carnegie Mellon (bare trees), Chicago (a rainy day), Vanderbilt (a close view of one doorway, not the campus), Tufts (trees and lawn, no landmark), Northwestern (a washed-out sky) and Washington University (dusk, fairly dark). These are used only on each college's own page, never in the homepage gallery or a page header. The Wisconsin photograph shows anniversary banners and small university flags on the building; they are incidental, but a picture without them would be better, so it is used only on that college's own page.
- **Application deadlines and current testing requirements** are not shown because they could not be verified college by college. The site shows the policy each college reported in the federal survey, with its year.

## The "Blue Hour" redesign (December 2026)

A founder chose design study A and the whole site now follows it (`docs/DECISION_LOG.md`, entries 46 to 54). What is not finished, and what to know:

- **The dark look reverses an earlier brief.** The December redesign asked for a light site because "more people like" it. The founder's later instruction wins, but nobody outside the build has seen the result. All three founders should look at it on their own devices, and show it to a few parents, before launch.
- **The three design studies are still in the build** at `/directions` (unlinked, `noindex`, not in the sitemap). Delete `src/app/directions/`, the line in `src/proxy.ts` and `e2e/directions.spec.ts` before launch.
- **Tested in Chromium only.** The pinned founders scene and the other scroll-linked effects use CSS scroll-driven animations (Chrome and Edge 115 or later, recent Safari). Any other browser, and anyone who asks for reduced motion, gets the complete still page; that path was checked by capture, but Firefox and Safari themselves were not available.
- **The homepage is long.** About 19,600 pixels on a desktop and 25,800 on a phone in the still layout (measured 22 December 2026; the moving founders scene adds about three screens), a little longer than before, because every interactive piece the founders asked for is still on it and the headlines are larger. The December critique's advice to cut it to six or seven scenes was not followed, because it means removing tools the founders asked for. That is the founders' call.
- **The second round (22 December 2026) added things only some browsers show.** The opening of a wide shot, the rising figure and the progress hairline need CSS scroll-driven animations; answers that open downward need `::details-content` and `interpolate-size` (Chrome and Edge today). Everywhere else the page is complete and still, and answers open at once. A browser older than early 2023 ignores `font-synthesis-weight` and will thicken Korean and Chinese headlines slightly.
- **Chinese headlines can break inside a phrase.** They no longer strand punctuation (see `docs/DECISION_LOG.md`, entry 71), but nobody fluent has read the breaks on a phone.
- **The wide shots on the narrative pages are mood, not evidence.** Each is a campus, credited under the words, and the page's own subject is not that campus. If a founder finds one misleading, remove its line from the page's `scenes`.
- **AVIF images are encoded on first request.** The first visitor to ask for a photograph at a new size waits for it to be encoded (about half a second here); it is cached after that. A host with its own image service (Vercel) does this itself.
- **The contact page hides the footer's founder band with `:has()`.** A browser without it (Firefox before 121) shows the contacts twice, as before.
- **The craft check lists about 40 "small tap targets" that are not faults:** price rows whose link is stretched over the row by a pseudo-element, licence links inside a credit line, short words such as "Reset". It lists them and does not fail on them.
- **The sheet of bone depends on the colour tokens being read through CSS variables.** `.bone` redefines them for its subtree. A colour written as a literal hex inside such a block will not turn over; none is today.
- **Korean and Chinese headline fonts must be re-cut when headlines change.** `public/fonts/display-*.woff2` hold only the characters in use. Run `npm run build-fonts` against a running site after editing Korean or Chinese headlines, or new characters will fall back to the device's font and look mismatched. Nothing checks this automatically. A fluent reader has not judged how the two faces read.
- **Chinese pages are the heaviest:** the Chinese headline font is 111 KB (Korean is 32 KB), loaded without blocking the page.
- **Dictionary strings left unused** by the redesign (the hero gallery labels, "your mentors", the second opening button, labels above headings, "photo coming soon") are still in `src/content/*`. They are harmless and can be removed in all three languages together.
- **One founder has no photograph.** He is shown by his published score in title-card type. The two existing photographs still differ in light and crop.
- **Impeccable's first-screen check reports one failure on the homepage that is not a fault:** "longest empty stretch". The founders scene holds still while the visitor scrolls, and a single tall still of the page shows that scroll distance as empty. The headline and the booking button pass at 1440 and 390 pixels.
- **The offline one-file preview does not embed the Korean and Chinese headline fonts**; those two languages fall back to system fonts there.
- **Share image:** set in the system font, because the image generator does not load the headline face.

## Product gaps

| Gap | Effect | Workaround |
| --- | --- | --- |
| No email verification at sign-up | An account can be created with an address the person does not own | Add before launch |
| No two-factor sign-in | Administrator accounts rest on one password | Long unique passwords; add TOTP before launch |
| No screen to add mentors, and the only command that creates one (`npm run create-admin`) also makes them an administrator | Fine for three founders, wrong for employees. (The demo has two mentors without administrator rights, so the permission itself works) | Build mentor management before hiring |
| No self-service account deletion | Users ask through the privacy form; an administrator erases the account | Admin → Privacy requests → Erase an account |
| A parent cannot unlink a student, or the reverse | Needs an administrator and the database | Build an "unlink" control |
| A minor's account works before the guardian accepts | See `docs/PRIVACY_REQUIREMENTS.md` | Decide with counsel |
| The under-13 screen at sign-up is not a "neutral" one | The error message states the age limit, and nothing stops a child from trying again with a different date | Ask counsel; if required, reword the message and remember the refusal on the device |
| No country-specific sign-up flow | The same consent steps apply to every visitor, although guardian-consent ages and privacy rules differ in the EU, the UK, China and Korea | Decide with counsel which countries to accept before marketing abroad |
| The booking form still asks a student to tick "I'm 13 or older" | Self-attestation only. Under-13s are blocked properly at sign-up; on the booking form a student in grade 8 or below is redirected to a parent | Keep or remove after counsel's view |
| Partial refunds are not applied automatically | A partial refund in Stripe is logged; sessions are not adjusted | Adjust by hand; full refunds are automatic |
| Refunds are started in Stripe's dashboard, not in the app | No refund button | Use Stripe |
| No video, calendar sync or reminders by text | Mentors paste a meeting link; families get an email and a calendar file | Sufficient for launch |
| No in-app or email notice when a message or feedback arrives | People must check the dashboard | Add email notifications |
| No file uploads | Essays are pasted as text; transcripts cannot be shared | Deliberate for now (fewer risks) |
| No rich text in essays | Plain text with word count and version history | Deliberate |
| No recurring billing | Monthly mentorship is bought one month at a time | Deliberate until policies are approved |
| No analytics | Nothing is measured | Plan in the marketing strategy; needs a privacy-friendly tool and a policy update |
| No content management screen | Text changes need a code change | Edit `src/content/*` |
| No newsletter sending | Double opt-in sign-up works; nothing sends a newsletter | Export from the database when needed |
| College explorer covers 44 colleges | A curated list, not a ranking | Add ids in `scripts/college-list.mjs` and re-import |

## Technical limits

- **Tested in Chromium only.** Firefox and Safari were not available in the build environment. Test both, and real phones, before launch.
- **No screen-reader pass.** Automated checks and keyboard checks pass; nobody has used the site with VoiceOver, NVDA or TalkBack.
- **Tested on the embedded database only.** PGlite is Postgres compiled to run in-process, so SQL behaviour matches, but the app has not been run against a hosted Postgres or under concurrent load from several servers.
- **No load testing.** Booking uses a transaction lock and a unique index, which are correct under concurrency, but throughput is unmeasured.
- **No continuous integration.** Tests run by hand. Add a GitHub Actions workflow that runs the "Before every release" commands in `docs/DEPLOYMENT.md`.
- **Reachability from mainland China is untested.** See `docs/LOCALIZATION.md`.
- **Content-Security-Policy allows inline scripts**, sessions last 30 days, sign-up reveals registered emails, booking manage links do not expire. See `docs/SECURITY.md`.
- **Retention depends on the scheduled job.** If `/api/cron/reminders` is not called, reminders are not sent and nothing is deleted.
- **Server Actions use Next.js 16.** The framework is new; read `AGENTS.md` and the bundled docs before changing framework code.
- **The readiness, timeline, score and checklist tools store progress in the browser only.** Clearing the browser clears it. They are not connected to accounts.
- **The design skills are reference material, not an automatic check.** They live in the repository's `.claude/skills/`. Impeccable was installed from its public source repository because its own installer could not be reached from the build environment, so its optional editor hooks are not set up and its usage reporting is switched off; nothing runs it on a commit. The Taste Skill adds about 122 MB to the repository, almost all reference images. The Playwright CLI is installed per machine (`npm install -g @playwright/cli`), not by `npm install`.
- **Chinese and Korean running text was reviewed in the build environment's fallback fonts**, which are lighter than the system fonts on a Mac, Windows PC or phone. Headlines now use the site's own Korean and Chinese display faces, so those look the same everywhere; body text still depends on the device.

## Fixed during review (kept for the record)

An independent security review found eleven problems; all were fixed and have tests: free sessions through the demo checkout on a live site, a guardian-consent bypass with a made-up invitation value, invitations usable by the wrong person, a race that allowed more sessions than paid for, a double-reschedule race, refunded sessions remaining bookable, webhook fulfilment without checking the amount, a forgeable client address, personal data in error logs, sign-in links in stored emails, and test switches that worked in production. Details are in the commit history and `docs/TESTING_REPORT.md`.
