# Product

<!-- impeccable:product-schema 1 -->

Captured on 20 December 2026 from this repository's own documents (`README.md`, `docs/BRAND_GUIDELINES.md`, `docs/PRODUCT_REQUIREMENTS.md`, `src/data/founders.ts`, `src/content/en/`), at a founder's instruction to use the brand, audience and founders already recorded here. No new interview was held. Anything marked *open* is undecided, not assumed.

## Platform

web

## Users

- **Parents of students in grades 8 to 12.** They are deciding whether to trust three college students with their child's applications. They read on a phone in the evening or on a laptop at a desk, compare against agencies that charge far more, and want to see price and limits before they talk to anyone.
- **Students.** They want someone close to their age who has just done this, and one place to keep the work.
- **International families.** First focus is Korea; the Chinese site is for parents who read Chinese. They need the U.S. process explained in their own language, with honest limits.
- **The three founders, as mentors and administrators.** They use the dashboards to run bookings, notes and reports.

The public site is read in English, Simplified Chinese and Korean. Many readers are not native English speakers.

## Product Purpose

Trailmark Admissions is college-admissions mentoring from three first-year Cornell students who applied in the 2025–26 cycle. It exists to give families recent, first-hand guidance at a price well below traditional consulting, without promising outcomes.

Success for a visitor is one action: booking the complimentary first session (a 30-minute planning call or a trial lesson with a founder). Success for the business is a family that understood the price, the limits and who the mentors are before they booked.

The company has not launched. It has no clients, no domain, no hosting and no payment account yet.

## Positioning

> We just went through it. Now we're here to guide you through it.

The mentors applied last year, from three different starting points: a public high school in Kansas, a selective exam school in New York City, and an international school in Jakarta. An agency staffed by former admissions officers cannot say that, and the founders do not claim what an agency claims: they are current students, not admissions officers, counselors or licensed professionals.

The second half of the position is openness: prices are published, each service says what it does not include, and college data shows its source and year.

## Operating Context

- A family usually arrives on the homepage or a founder page, checks the founders and the price, and books the free session. Parents and students often look separately.
- The founders publish their own phone numbers and cornell.edu email addresses on the site; families may call, text or email instead of booking.
- The college explorer and the free planning tools are used on their own, without an account, sometimes repeatedly over months.
- After booking, families and mentors work in signed-in dashboards: tasks, essay drafts with mentor feedback, scores, session notes, reports, messages, billing.

## Capabilities and Constraints

Built and working in preview: the public site in three languages, 16 service pages, pricing, a 44-college explorer with comparison, four planning tools, booking against real mentor availability, accounts and dashboards for four roles, and Stripe Checkout in test mode.

Constraints that design work must keep:

- **Never guarantee or imply admission**, scholarships or score gains, in any language. A test enforces this.
- **Never invent a fact**: no made-up results, testimonials, reviews, client counts, availability or college data. Missing data says "Not published".
- **Independent.** Not affiliated with or endorsed by Cornell or any university. The disclaimer stays on every page. No university logos, seals or wordmarks.
- **Essays: we help, we do not write.** No feature generates or rewrites essay text.
- **Prices are proposed**, not approved (`pricingStatus.approved = false`). They must stay labelled as proposed until the founders approve them.
- **Legal pages are drafts** and carry a draft banner until a lawyer signs off.
- **One solid button per screen.** On public pages it is always "book the complimentary first session"; on a form it is the submit.
- **Three languages change together.** English is the source; Chinese and Korean must keep the same keys, numbers and list lengths (`npm run i18n:check`).
- **Founder privacy.** The site shows each founder's school, program, test score, named honors and the one phone number and email each supplied. No GPA, class rank or other personal details. A founder's family background is never a qualification.

Open:

- *Open:* the name has had a preliminary screen only; it is not legally cleared and could change.
- *Open:* final prices, the legal entity, the domain and the launch date.
- *Open:* one founder's photograph and full list of admitting colleges have not been supplied.
- *Open:* the Chinese and Korean translations await review by fluent readers.

## Brand Commitments

- **Name:** Trailmark Admissions. A trail mark, or blaze, is the painted sign that tells a hiker they are still on the path; someone who walked it first put it there.
- **Voice:** a capable older student who respects the family's intelligence. Direct, specific, warm, a little dry. Short sentences. Numbers with their source. Never an agency: no fear, no urgency, no "secrets", no "dream school", no superlatives about ourselves.
- **Identity already in use ("Blue Hour", chosen by a founder in December 2026):** a night-blue ground, bone-coloured type and one lamp-coloured accent; Sofia Sans Extra Condensed in capitals for title-card headlines and Hanken Grotesk for text; campus photographs held dark; the name set in type as the logo, with the double trail blaze kept for the browser tab. The full visual system, with tokens and rules, is in `docs/BRAND_GUIDELINES.md` and `src/app/globals.css`; this file does not restate it.
- **Photography:** the founders' own photographs; real campus photographs from Wikimedia Commons under free licences, each credited on `/photo-credits`. No stock photographs of students, no AI-generated images, no photograph in which a recognisable person is the subject.
- **Required disclaimer** in the footer of every page and on founder pages (text in `docs/BRAND_GUIDELINES.md`).

## Evidence on Hand

- **Founders:** three profiles with school, program, origin, test score, named honors and the colleges that admitted them, all self-reported and awaiting each founder's confirmation (`src/data/founders.ts`, `src/content/en/founders.ts`). Photographs for two founders in `public/images/founders/`; the third shows a monogram.
- **College data:** 44 selective U.S. colleges from the U.S. Department of Education, with year and retrieval date (`src/data/colleges.generated.json`, `docs/DATA_METHODOLOGY.md`).
- **Campus photographs:** 39 credited photographs covering 36 of the 44 colleges (`src/data/campus-photos.json`).
- **Prices:** proposed packages in `src/data/pricing.ts`.
- **Absent, and not to be fabricated:** testimonials, reviews, client results, counts of students helped, press, partner logos, success rates.

## Product Principles

1. Say who we are exactly: recent applicants, current students, nothing more.
2. Show the price and the limits before asking for anything.
3. Every number has a source, and a missing number stays missing.
4. The student does the student's work; we guide.
5. One clear next step: the free first session.

## Accessibility & Inclusion

Target is WCAG 2.2 AA, checked by an automated audit on every page type (`npm run a11y`) and a keyboard check. Focus rings are always visible. Primary controls on public pages are at least 44px tall. Every interactive piece works with a keyboard and under `prefers-reduced-motion`, and content is readable without JavaScript. Chinese and Korean use the reader's system fonts. Status is never shown by colour alone.
