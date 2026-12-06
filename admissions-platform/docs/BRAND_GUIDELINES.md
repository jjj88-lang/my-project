# Brand guidelines

Last updated: 2026-12-06

## Name: "Proxima" is a working name

**Not cleared. Not purchased. Not final.** The founders have not approved a name, and nothing has been registered.

Why it was chosen as the working name: *proxima* means "nearest". Proxima Centauri is the closest star to our own. The company's whole claim is proximity: mentors who are one year ahead of the student, not twenty. It gives the visual system (an orbit, a nearby star, warm light on a dark field) something true to stand on.

What has and has not been checked:

| Check | Result (2026-12-06) |
| --- | --- |
| Domain registry lookup | `proximaadmissions.com` and `proximamentors.com` were unregistered. `proxima.com`, `getproxima.com` and **`proximaeducation.com` are registered to someone else.** Availability can change any day; nothing was bought. |
| Web search for a same-name admissions or tutoring company (three searches) | No admissions-consulting company named Proxima surfaced. Similar-sounding: **Proximity Learning** (K-12 virtual instruction and tutoring). |
| Trademark listings surfaced by search (third-party aggregators, not the USPTO database itself) | Two abandoned PROXIMA applications in Class 41 (education); **PROXIMAL** is registered in Class 41; at least one registered PROXIMA mark whose class we could not confirm. |
| Proper USPTO search, state business registries, app stores, social handles | **Not done.** |
| Legal clearance | **Not done.** Requires a trademark attorney. |

This is a preliminary screen, not a clearance. Before any public launch a trademark attorney should search Class 41 (education services) and Classes 9 and 42 (software), and the owner of `proximaeducation.com` should be identified.

**Renaming is cheap by design.** The name, descriptor and legal name live in `src/brand.config.ts`; content files refer to the company through that config or through the single word in their own copy. Renaming means editing the config, replacing the word in `src/content/*`, and swapping the logo mark in `src/components/site/Logo.tsx`.

Alternatives explored are in the internal naming memo (delivered to the founders separately, not in this repository).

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

> Proxima is an independent business. It is not affiliated with, sponsored by or endorsed by Cornell University or any other college or university. University names are used only to describe where our mentors study and to present public data.

University names appear in plain text only. **No university logos, seals, colours-as-identity or campus photography implying affiliation.** Cornell's name-use policy has not been reviewed by counsel; see `docs/LAUNCH_CHECKLIST.md`.

## Visual system

The idea: a nearby star. Dark, calm sky; one warm point of light; thin orbital lines. Editorial serif headlines on paper-coloured pages. It should feel closer to a well-made magazine or an aerospace company's site than to a tutoring centre.

### Colour

| Token | Hex | Use |
| --- | --- | --- |
| `night` | `#0a0e18` | Hero and footer background |
| `night-2`, `night-3` | `#111727`, `#1b2338` | Panels and hover states on dark |
| `paper` | `#f7f4ee` | Page background |
| `paper-2` | `#efeae0` | Alternate section background |
| `card` | `#fdfcf9` | Cards and form fields |
| `ink` | `#14161b` | Body text on light |
| `muted` | `#5b606b` | Secondary text on light (passes 4.5:1 on paper and card) |
| `mist` | `#aab1c2` | Secondary text on dark |
| `line` | `#dcd5c6` | Hairlines on light |
| `ember` | `#e4572e` | The star. Accents on dark backgrounds, large display emphasis |
| `ember-600` | `#c8451f` | Primary buttons (white text) and focus rings |
| `ember-700` | `#a93613` | Ember-coloured **text** on light backgrounds and tinted notices |
| `leaf` | `#2c6a4d` | "Paid", "confirmed", success |
| `gold` | `#a8741a` | Rare highlight |

Rules: ember is an accent, never a background for long text. Use `ember-700`, not `ember`, for small text on light backgrounds; `ember` on paper fails contrast. Status is never shown by colour alone: every status has a word.

### Type

| Role | Face | Notes |
| --- | --- | --- |
| Display | Instrument Serif | Headlines, founder names, prices. Regular weight only; italic for emphasis in English. |
| Text | Geist | Everything else. |
| Data | Geist Mono | Eyebrow labels, dates, figures, table numbers (`.num`, `.eyebrow`). |

Fonts are downloaded at build time and served from our own domain. Chinese and Korean text uses the reader's system fonts (PingFang, Apple SD Gothic Neo, Microsoft YaHei, Malgun Gothic, Noto) so nothing is fetched from a third party. See `docs/LOCALIZATION.md` for CJK rules.

### Layout and components

- Content width 1180px (`.container-x`); generous vertical rhythm; hairline rules instead of boxes where possible.
- Radius: 16px on cards (`rounded-2xl`), full pill on buttons and inputs in marketing forms.
- One primary action per screen, in ember. Secondary actions are outlined.
- Photography: founders only, black and white, cropped consistently. No stock photos of students, campuses or handshakes. A founder without an approved photo gets a monogram tile, not a placeholder face.

### Motion

Quiet and slow: content rises 18px and fades in once as it enters view; the star pulses on a five-second cycle; orbits turn over minutes. All of it is disabled under `prefers-reduced-motion`, and content is fully visible without JavaScript.

### Logo

A small orbit mark with an ember point, beside the wordmark in Instrument Serif. It is a working mark drawn in code (`src/components/site/Logo.tsx`), not a commissioned logo. Clear space: the height of the mark on every side. Minimum height 20px.

## Accessibility is part of the brand

Target: WCAG 2.2 AA. Contrast ratios above are checked by an automated audit on every page type (`npm run a11y`). Focus rings are always visible. Primary controls on public pages are at least 44px tall; compact dashboard buttons are at least 36px, above the 24px minimum in WCAG 2.2.
