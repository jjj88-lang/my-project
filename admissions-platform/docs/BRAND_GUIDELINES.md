# Brand guidelines

Last updated: 2026-12-06

## Name: Trailmark Admissions

**Chosen by the founders on 6 December 2026. Not legally cleared. Nothing has been purchased or registered.**

A trail mark (or blaze) is the painted sign on a tree or rock that tells a hiker they are still on the path. Someone who walked the trail first put it there. That is the company's claim in one image: mentors who were on this path a year ago, marking it for the student behind them. The logo, the section labels and the step markers all use the blaze shape.

What has and has not been checked:

| Check | Result (2026-12-06) |
| --- | --- |
| Domain registry lookup | `trailmarkadmissions.com`, `trailmarkmentors.com` and `trailmarkeducation.com` were unregistered. `trailmark.com` and `gettrailmark.com` are registered to someone else. Availability can change any day; nothing was bought. |
| Web search for a same-name admissions or tutoring company | No admissions-consulting or tutoring company named Trailmark surfaced. |
| Trademark listings surfaced by search (third-party aggregators, not the USPTO database itself) | **TRAILMARKE** (one letter different) is listed as a live registration in Class 41, the education class, for business and executive education and coaching, owned by a Texas company. **TRAILMARK** is listed as registered to a Trailmark Inc. in Class 36 (insurance and financial services). |
| Proper USPTO search, state business registries, app stores, social handles | **Not done.** |
| Legal clearance | **Not done.** Requires a trademark attorney. |

This is a preliminary screen, not a clearance. The TRAILMARKE registration is the item to put in front of a trademark attorney first: it is nearly the same word in the same class, although for a different audience. Do that before printing anything, buying a domain or filing.

**Renaming is cheap by design.** The name, descriptor and legal name live in `src/brand.config.ts`; content files refer to the company through that config or through the single word in their own copy. Renaming means editing the config, replacing the word in `src/content/*`, and swapping the logo mark in `src/components/site/Logo.tsx`. The site was renamed once already in an afternoon.

## Positioning

> We just went through it. Now we're here to guide you through it.

Exceptional admissions mentorship. Real, recent experience. A more accessible price.

Three first-year Cornell students who applied in the 2025–26 cycle, from three different starting points: a public high school in Kansas, a selective exam school in New York City, an international school in Jakarta.

## Voice

**Sound like:** a capable older student who respects the family's intelligence. Direct, specific, warm, a little dry. Short sentences. Numbers with their source.

**Never sound like:** an agency. No fear, no urgency, no "secrets", no "dream school", no superlatives about ourselves.

| Do | Don't |
| --- | --- |
| "We applied last year. Here is what we would do differently." | "Our proven system unlocks elite admissions." |
| "No one can guarantee admission, and we never do." | "Maximize your chances by 5x." |
| "$95 for one hour. You choose the agenda." | "Invest in your child's future today." |
| "We are students, not former admissions officers." | "Ivy League experts." |
| Say what a service does not include. | Leave limits for the contract. |

### Claims we may make

Only what is true and on file: each founder's own school, program, test score, named honors and the colleges that admitted them (as each founder has confirmed).

On essays, say what we do: help with the topic, the structure and detailed feedback on every draft, through to a final polish. Do not describe the service as writing essays for students, and do not build features that generate essay text.

### Claims we may never make

- Any guarantee or implied likelihood of admission, scholarship or score increase.
- Client results, testimonials, reviews, counts of students helped, or "success rates". The company has no clients yet. When it does: written consent (a parent's for a minor), first name and initial, and no selection of only the good ones.
- Affiliation with, endorsement by, or inside knowledge of Cornell or any university or testing organization.
- That the founders are admissions officers, counselors, or licensed professionals.
- Legal compliance ("COPPA compliant", "FERPA compliant"). We describe what we do; we do not certify ourselves.
- A founder's family background as a qualification.
- Scarcity or urgency that is not literally true.

### Required disclaimer

Appears in the footer of every page and on founder pages:

> Trailmark Admissions is an independent business. It is not affiliated with, sponsored by or endorsed by Cornell University or any other college or university. University names are used only to describe where our mentors study and to present public data.

University names appear in plain text only. **No university logos, seals or wordmarks, anywhere.** Campus photographs are used as editorial illustration (see Photography below). Cornell's name-use policy has not been reviewed by counsel; see `docs/LAUNCH_CHECKLIST.md`.

## Visual system

The idea: a well-marked trail in daylight. White pages, deep evergreen, and one warm amber accent, the colour of a painted blaze. Real photographs of real campuses. It should feel like a confident, modern education company, not a tutoring flyer and not a template.

### Colour

| Token | Hex | Use |
| --- | --- | --- |
| `paper` | `#ffffff` | Page background |
| `paper-2` | `#f5f6f1` | Alternate section background, footer |
| `sage` | `#e9f0e6` | Tinted panels (first-session section, closing call to action) |
| `card` | `#ffffff` | Cards and form fields |
| `line` | `#e0e5da` | Hairlines and card borders |
| `ink` | `#111a15` | Text |
| `muted` | `#55605a` | Secondary text (passes 4.5:1 on white, `paper-2` and `sage`) |
| `pine-600` | `#1b4d3e` | Primary buttons, links, selected states, the logo |
| `pine-700` | `#143c30` | Evergreen **text** at small sizes |
| `pine-50`, `pine-100` | `#eef5f0`, `#d9e9df` | Tints behind icons and bars |
| `sun` | `#f7b731` | The blaze. The "book your free first session" button, section markers, highlights |
| `sun-600`, `sun-100` | `#e9a516`, `#fdf0cc` | Hover state; tinted notices |
| `forest`, `forest-2`, `forest-3` | `#0f2f25`, `#153a2e`, `#1b4d3e` | The few dark accents: a featured price card, a callout |
| `mist` | `#cfdcd4` | Secondary text on `forest` |
| `leaf` | `#23754d` | "Paid", "confirmed", success |
| `gold` | `#946200` | Amber-coloured text on white, where amber itself would fail contrast |

Rules:

- White is the default. Dark panels are an accent, at most one or two on a page.
- **Amber is reserved.** The amber button means one thing everywhere: book the complimentary first session. Other primary buttons are evergreen.
- Text on amber is always `ink`, never white. Amber is never used for text on white; use `gold`.
- Use `pine-700`, not `pine-600`, for small evergreen text.
- Status is never shown by colour alone: every status has a word.

### Type

| Role | Face | Notes |
| --- | --- | --- |
| Display | Bricolage Grotesque, bold | Headlines, founder names, prices, big numbers (`.display`). Tracking −0.026em: tight, but the letters never touch. |
| Text | DM Sans | Everything else, including labels and figures (`.num` gives tabular figures). |

Fonts are downloaded at build time and served from our own domain. Chinese and Korean text uses the reader's system fonts (PingFang, Apple SD Gothic Neo, Microsoft YaHei, Malgun Gothic, Noto) so nothing is fetched from a third party. See `docs/LOCALIZATION.md` for CJK rules.

### Layout and components

- Content width 1200px (`.container-x`); generous vertical rhythm; full pill on buttons.
- Two radii. Cards and controls inside a section take 20px (`rounded-card`, `.card-x`); photographs and large panels take 28px (`rounded-panel`). Small tiles inside a card take 12px.
- A surface is raised once: a hairline border or a shadow, never both. `--shadow-soft` and `--shadow-lift` carry their own hairline, so an element that uses one has no border.
- The amber blaze label (`.kicker`) is used only where it says something the heading does not: a page's name, a founder's role, who a section is for. It does not sit above every heading. Small labels (`.eyebrow`) are sentence case, never capitals.
- A list of statements is set as rows with hairlines between them, not as a grid of identical cards. Numbers appear only where the order means something. Steps that are a real sequence are joined by a dotted trail (`.trail-v`, `.trail-h`).
- Running text is kept to roughly 70 to 75 characters a line (`max-w-[52ch]` at body size).
- One amber action per screen at most (besides the header button). Secondary actions are outlined. No glows, blurred colour washes or gradients behind content.
- Motion is quick and quiet: a pressed control shrinks slightly (`.press`), cards lift only under a mouse pointer, new content fades up in under 0.3 seconds, and sections fade in once as they scroll into view, all on one curve (`--ease-out`). Nothing scrolls by itself, and all of it is off for visitors who ask for reduced motion.
- Interactive pieces on the homepage: the campus gallery, the first-session picker, service tabs, the year-by-year path, the college map and the cost explorer. Each one works with a keyboard and without animation, and none of them invents data.
- The colleges the founders were admitted to are set as a line of type under the hero: names only, no logos, and no moving ticker.

### Design tools

The repository's `.claude/skills/` folder holds four design skills (see its `README.md`), and `PRODUCT.md` in this folder is the product brief they read. They are reviewing aids: this document and `src/app/globals.css` remain the source of truth for the brand.

### Photography

- **Founders:** their own photographs, in colour, cropped consistently. A founder without an approved photo gets a monogram tile, not a placeholder face.
- **Campuses:** real photographs from Wikimedia Commons under public-domain, CC0, CC BY or CC BY-SA licences only. Every photograph is listed on the `/photo-credits` page with its author, licence, source link and the changes we made (resized, some cropped), which is what those licences require. The list lives in `src/data/campus-photos.json`; a photograph that is not in that file must not be added to `public/images/campus/`.
- Campus photographs illustrate public data about a college. Each one is captioned with the place, the standing disclaimer stays on every page, and no photograph is used to suggest that a university works with or approves of the company.
- No stock photographs of students, handshakes or graduation caps. No AI-generated images. No photograph in which a recognisable person is the subject.

### Motion

Quiet: content rises and fades in once as it enters view; the hero gallery cross-fades every six seconds and pauses on hover or focus; the list of the founders' own admits scrolls slowly and pauses on hover. Under `prefers-reduced-motion` the gallery stops advancing, the scrolling list becomes a static wrapped list and transitions are removed. Content is fully visible without JavaScript.

### Logo

A double trail blaze: an evergreen rounded square with a white lower blaze and an amber upper blaze stepped to the right, which on a marked trail means "the path turns here". The wordmark is "Trailmark" in Bricolage Grotesque with "ADMISSIONS" beneath in small capitals. It is a working mark drawn in code (`src/components/site/Logo.tsx`), not a commissioned logo. Clear space: the height of the mark on every side. Minimum height 20px.

## Accessibility is part of the brand

Target: WCAG 2.2 AA. Contrast ratios above are checked by an automated audit on every page type (`npm run a11y`). Focus rings are always visible. Primary controls on public pages are at least 44px tall; compact dashboard buttons are at least 36px, above the 24px minimum in WCAG 2.2.
