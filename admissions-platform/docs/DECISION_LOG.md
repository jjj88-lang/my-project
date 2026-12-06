# Decision log

Decisions made while building the preview, with the reasoning, so the founders can overturn any of them knowingly. Newest last. Add to this file when a decision changes.

| # | Decision | Why | Who decided | Reversible? |
| --- | --- | --- | --- | --- |
| 1 | Working name "Proxima" | Means "nearest": the claim is proximity in age and experience. Gave the design something true to build on | Development team; **founders have not approved** | Yes. Name lives in `src/brand.config.ts` |
| 2 | Public repository holds the site, founder bios and photos. Pricing strategy, the financial model, the founder credential database and competitor research stay out and are delivered as files. Résumés are never committed | Founders' instruction (question dialog) | Founders | n/a |
| 3 | Founder profiles show test scores and named honors; GPA and class rank are not published | Founders' instruction (question dialog) | Founders | Yes |
| 4 | Photo 1 is Justin, photo 2 is Taiyo; Brian has a monogram until he supplies a photo | Founders' answer. No placeholder faces, ever | Founders | Yes |
| 5 | Next.js 16 (App Router), TypeScript, Tailwind 4, Drizzle, Postgres | One codebase for the marketing site and the platform; static pages for speed and search; a typed schema for data about minors | Development team | Costly |
| 6 | Embedded Postgres (PGlite) for local work and tests; hosted Postgres in production | Anyone can run the whole platform with no setup, and tests run real SQL | Development team | Yes |
| 7 | Custom session authentication instead of a hosted identity service | Fewer third parties holding minors' data; under-13 and guardian rules need custom logic anyway. Cost: we own the security of it, and two-factor sign-in is still to build | Development team | Yes, with effort |
| 8 | Cache Components left off; marketing pages prerendered per locale, dashboards rendered per request | Simple, predictable model. Signed-in state in the header comes from a small non-secret cookie read on the client | Development team | Yes |
| 9 | Static Content-Security-Policy that allows inline scripts | A nonce-based policy forces every page to render per request, costing speed on a mostly static site. Accepted for the preview; revisit before launch | Development team | Yes |
| 10 | Three locales in the URL (`/en`, `/zh`, `/ko`); translations are partial objects merged over English | A missing string falls back to English instead of breaking a page; a script enforces identical structure | Development team | Yes |
| 11 | Chinese and Korean shipped as labelled machine drafts; legal documents left in English | Honest about status. Translating an unreviewed contract creates two unreviewed versions | Development team | Yes, after review |
| 12 | Chinese pages state that all calls are in English; Korean calls are offered only with Brian | No founder speaks Chinese; Justin's Korean is conversational. Do not promise a language nobody can deliver | Development team, from founder résumés | Yes, when staffing changes |
| 13 | College data from the federal College Scorecard and IPEDS only; missing values shown as "Not published" | The directive's rule: never invent a figure. Each number carries its source, year and retrieval date | Founders' directive | No |
| 14 | Application deadlines and current testing requirements are not displayed | A first pass was collected but could not be verified college by college. Wrong deadlines hurt families | Development team | Yes, once verified |
| 15 | No admission-chance calculator; the readiness tool is a checklist | A probability would be a guess presented as fact | Development team | Founders' call |
| 16 | No testimonials, counts or success rates anywhere; the home page explains what is shown instead | The business has no clients. Fabricated proof is forbidden by the directive | Founders' directive | n/a |
| 17 | Prices are proposed (`approved: false`) and labelled so everywhere; live payments are impossible until approved | The directive: do not finalize prices without founder approval | Founders' directive | Founders approve |
| 18 | One-time payments only. Monthly mentorship is bought a month at a time and never renews by itself | Automatic renewal needs reviewed cancellation terms and adds billing risk for a student-run business | Development team | Yes |
| 19 | Refund rule: the unused share of what was paid (price divided by sessions, for each unused session) | The earlier draft removed a "package discount", which produced nonsense for programs priced above the single-session rate. Simple rules are easier to honor | Development team; **needs founder and legal approval** | Yes |
| 20 | Checkout fails closed on production builds | An independent review showed the demo checkout would have given away sessions on a live site with no Stripe key | Development team | No |
| 21 | Students own their essay text. Mentors comment; nobody else can edit. Parents read an essay only if the student shares it | Academic integrity, and a teenager's drafts are private by default | Development team | Founders' call |
| 22 | Under-13s cannot create accounts; 13 to 17 need a parent's email or invitation; minors cannot purchase | Minimum defensible position before legal review | Development team | With counsel |
| 23 | Family invitations bound to the invited email and role, shown with the inviter's identity, and require a ticked box | An independent review found the first version let the wrong person link, and let a minor skip the guardian step | Development team | No |
| 24 | No analytics, advertising or third-party scripts; fonts self-hosted | Nothing to consent to, no cookie banner, faster pages, and works where Google is blocked | Development team | Yes, with a policy update |
| 25 | No file uploads | Removes a whole class of security and privacy risk for the preview | Development team | Yes |
| 26 | Account erasure keeps payment records under an anonymous placeholder | Deletion requests and accounting rules both have to be honored | Development team; confirm with counsel | Yes |
| 27 | "Independent business", not "company", in public copy | No legal entity exists yet | Development team | Yes, after formation |
| 28 | Public documents do not discuss any individual founder's personal circumstances beyond their published profile | The repository is public | Development team | n/a |
