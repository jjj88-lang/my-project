# Brand guidelines

Last updated: 2026-12-20

## Name: Trailmark Admissions

**Chosen by the founders on 6 December 2026. Not legally cleared. Nothing has been purchased or registered.**

A trail mark (or blaze) is the painted sign on a tree or rock that tells a hiker they are still on the path. Someone who walked the trail first put it there. That is the company's claim in one image: mentors who were on this path a year ago, marking it for the student behind them. The small mark in the browser tab is that blaze.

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

## Visual system: Blue Hour

Chosen by a founder on 20 December 2026 from three studies (`docs/DECISION_LOG.md`, entries 42 to 54). It replaces the white, evergreen-and-amber system.

The idea: a film at dusk. The ground is night blue, the type is the colour of bone, and one lamp-coloured accent marks what matters. Headlines are set like title cards, in condensed capitals at very large sizes. Campus photographs are held dark behind them. The page is built from scenes that change scale, not from bands of the same height. It should look like it was made for three people who applied last year, and for nobody else.

### Colour

| Token | Hex | Use |
| --- | --- | --- |
| `paper` | `#090c11` | The page |
| `paper-2` | `#0d1218` | A second sheet, one shade up: alternate scenes |
| `card` | `#11161e` | Raised surfaces: fields, menus, a figure that needs a frame |
| `sage` | `#161c26` | A panel inside a card |
| `line` | `#262d37` | Hairlines |
| `ink` | `#efe9dd` | Bone: text, and the solid plate of the main action |
| `muted` | `#a9b0b8` | Secondary text (8:1 on `paper`, 7:1 on `card`) |
| `lamp` | `#f1b869` | The one accent: scores and other large figures, short labels, the hover of a plate, the current page in the menu |
| `lamp-600` | `#e2a34d` | Reserved for a pressed or deeper lamp |
| `leaf` | `#8fd3a8` | "Paid", "confirmed", success |
| `alert` | `#ff9f90` | Form errors |

Rules:

- **Depth comes from the steps of the ground and a hairline, not from drop shadows.** Only a floating layer (the contact menu, the compare tray) takes a shadow.
- **Lamp is an accent, never a surface for running text.** A screen that is more than a few per cent lamp is wrong.
- **One sheet of bone per page at most, and it is the price list.** On the homepage and on the pricing page the prices are set on a full-width sheet of bone with night text: a document lit on the table. Put the class `bone` on the block; inside it every token turns over (the ground is bone, `ink` is night, `muted` is `#4b5058`, hairlines are `#cbc3b2`, and `lamp` deepens to `#7a4d0c`, which is 6:1 on bone and so still passes as text), which means the ordinary utilities and components work there unchanged. Do not use it for anything else, and do not build pale panels.
- **A plate of bone** with night text (`bg-ink text-paper`, class `on-light` for its focus rings) is a different thing: an object, not a ground. It is used for the main action, for the chosen option of a control, and once on the homepage for the sample monthly report.
- Text on a plate of bone is `paper`. Text on a photograph is `ink`, over the photograph's dark gradient.
- Status is never shown by colour alone: every status has a word.
- Chart colours for the two series of the College Explorer scatter are `#cd8e37` and `#5b97e3`. They were checked for contrast against `card` and for separation under colour-blind simulation; do not swap them for the tokens above.

### Type

| Role | Face | Notes |
| --- | --- | --- |
| Display | Sofia Sans Extra Condensed, extra bold, capitals | Headlines, founder names, college names, prices and other large figures (`.display`). Line height 0.86 to 0.92. |
| Text | Hanken Grotesk | Everything else, including labels and small figures (`.num` gives tabular figures). Body size 17px, line height 1.55. |
| Display, Korean | Black Han Sans | Headlines on Korean pages. |
| Display, Chinese | ZCOOL QingKe HuangYou | Headlines on Chinese pages. |

- **Three fixed roles:** `.t-title` (a page's title), `.t-section` (a scene's title), `.t-figure` (a score or other figure set as large as a headline), plus `.t-place` for a founder's city. Everything else uses the size steps (`text-3xl` and so on); inside `.display` each step is re-cut about one and a half times larger, because a condensed face needs the size to carry the same weight.
- **No label above a headline.** A short lamp-coloured line (`.kicker`) is used only as the name of a list or a group of facts, never as an eyebrow over a title.
- Running text stays near 52 to 60 characters a line. Secondary text is `muted`; primary running text is `ink`.
- Links in text are bone with a lamp underline (`.link-underline`). Menu links draw a hairline under themselves (`.nav-link`).
- **Latin letters and figures inside Korean and Chinese headlines keep their full weight.** The two display faces have one weight; headlines ask for 800 with `font-synthesis-weight: none`, which leaves Hangul and Hanzi exactly as drawn and sets "1:1", "SAT 1600" or "$95" beside them as heavily as in English.
- **Line breaks in headlines.** English and Korean break between words, never inside one. Chinese breaks between characters, and a comma or full stop never starts a line (`line-break: strict`).
- Fonts are downloaded at build time and served from our own domain. The Korean and Chinese display faces are cut down to the characters the site sets in headlines (`npm run build-fonts`, output in `public/fonts/`); both are under the SIL Open Font License, and the licence files sit beside them. Korean and Chinese running text uses the reader's system fonts. Signed-in pages use system fonts for Korean and Chinese headlines too, because a name or an essay title someone typed can hold characters the cut-down faces lack. See `docs/LOCALIZATION.md`.

### Layout and components

- Content runs wide: up to 1560px, with a gutter of `--pad` (20px to 64px, the measure the homepage title is cut to).
- **Corners are cut, not rounded.** Controls and cards take 2px (`rounded-card`); photographs take none (`rounded-panel`). Only a true circle (a status dot) is round. No pills.
- **Buttons are plates.** One solid plate of bone per screen: booking the first session on public pages (`variant="accent"`), the submit on a form (`primary`). Every other action is an outline (`ghost`), or `ghost-dark` over a photograph. The plate turns lamp under a pointer and shrinks slightly when pressed. Buttons carry no arrows.
- **Choices are chips** (`chipClass()`): the chosen one is a plate, the others outlines, all at least 44px tall.
- **Lists are ledgers.** A set of statements, services, guides, prices or facts is rows under hairlines, not a grid of look-alike cards. A box is kept for a figure that needs a frame (a chart, a form).
- **Prices are a price list.** One row per package with the same three columns, so every price sits in the same right-hand column down the page.
- Numbers appear as figures only where the order means something (the steps of a process) or the number is the fact (a score, an admit rate, a price).
- Scenes are separated by a hairline and change scale: a title card, a ledger, a tool, a photograph.
- **A page must not open every scene the same way.** A title on the left with a paragraph low on the right (`SectionHead split`) is the plain opening; ten of them in a row read as one template. The others: a **wide shot** (`PhotoScene`: the scene's title over a held campus photograph, full width; at most two on a page besides the opening and the close), the **sheet of bone**, a **figure set as large as the screen** (`.scene__num`, for one sourced number), and a **title in a side column that holds** while its list scrolls beside it (`lg:sticky`).
- **The narrative pages are written as blocks, and each kind of block has one form** (`Blocks.tsx`): a passage (side title that holds, lead paragraph), a numbered route beside its title, principles as full-width rows of headline type behind numerals, three items or fewer as headlines, many small facts as a grid, boundaries as statements side by side, a statement in lamp. A page file may open one block on a wide shot. Add a new form for a new kind of content; do not restyle one block on one page.
- **A group's name and the items in it are never the same size.** Where the items are the large lines (the services index), the group is named by a small lamp label that holds beside its list.
- **A figure never breaks, and a word never breaks inside itself.** A price, a score or a range is one thing (`.display.num` holds it on one line). If a headline word does not fit its column at some width, change the column or the size at that width; do not let the browser split the word. `npm run craft` finds both.
- **Something a thumb must hit is at least 40 pixels tall** unless it is a link inside a sentence. A text link on its own line takes `.tap`; a row that is a link is tappable across its width.
- **No typed arrows.** A link that leaves the site carries the drawn mark (`Out`); a back link is just its words.
- Every page ends with the closing scene (`FinalCta`) and then the footer, which opens with the three founders' names, phone numbers and email addresses.
- The bar across the top is clear over the first screen and takes a ground once the page moves. It carries the booking link at every width, and the language switcher from 768px.

### Design tools

The repository's `.claude/skills/` folder holds four design skills (see its `README.md`), and `PRODUCT.md` in this folder is the product brief they read. They are reviewing aids: this document and `src/app/globals.css` remain the source of truth for the brand.

### Photography

- **Campuses are held dark.** Every campus photograph is shown with the `.still` treatment (darker, lower saturation) under a night gradient, so type can sit on it and photographs from different days and cameras belong together. The line that names the place, the photographer and the licence says so: "Shown darkened and cropped."
- **Wide shots inside a page** (`PhotoScene`) follow the same rules and carry their credit line under the words. The homepage has two: a Cornell building behind the Cornell admit-rate figure, and another university's hall at sunset above the list of what every college costs. The picture should belong to what the scene says.
- **The first photograph a visitor sees is not a named university building.** The homepage opens on a waterfall. A tower or a hall as the opening picture reads as that university's own page.
- **Founders:** their own photographs, in colour with the saturation calmed (`.portrait`), in a 4:5 frame with square corners. A founder without an approved photograph is shown by their published score in title-card type, never by a placeholder face, a monogram or a "photo coming soon" line.
- Campus photographs come from Wikimedia Commons under public-domain, CC0, CC BY or CC BY-SA licences only. Every photograph is listed on the `/photo-credits` page with its author, licence, source link and the changes we made (cropped, resized and darkened), which is what those licences require. The list lives in `src/data/campus-photos.json`; a photograph that is not in that file must not be added to `public/images/campus/`.
- Campus photographs illustrate public data about a college. The standing disclaimer stays on every page, and no photograph is used to suggest that a university works with or approves of the company.
- No stock photographs of students, handshakes or graduation caps. No AI-generated images. No photograph in which a recognisable person is the subject. No university logos: college names are set in type.

### Motion

One authored sequence, and quiet feedback everywhere else. All of it is CSS; no animation library is loaded.

- **The homepage opening:** the photograph settles, the title rises word by word behind a mask, and as the visitor scrolls the next sheet rises over the held photograph.
- **The founders scene:** where the browser can tie an animation to scrolling, the stage holds still for three screens while each founder's portrait, score and city play in turn. Everywhere else the three are set one under another.
- **Page titles** rise word by word once, when the page opens (`Rise`). **Scene titles** rise into their mask as they scroll into view. Held photographs drift slightly inside their frame.
- **A wide shot opens** from an inset frame to the full width as it comes up the screen, and the figure set over it rises from under its baseline. Both are tied to scrolling.
- **A lamp hairline under the bar** fills from the left as the visitor moves down the page. It is shown only where the browser can tie it to scrolling.
- **An answer opens downward** out of its question and closes faster than it opens (where the browser can animate to an element's natural height; elsewhere it simply opens). **Bars in a chart** move to their new length when the visitor changes the question.
- **Feedback:** a pressed control shrinks to 97%; hover changes colour or draws a hairline and never moves the element under the pointer; menus fade up in about 0.2 seconds; nothing bounces.
- Tools and forms (booking, the College Explorer, the dashboards) have no entrance animation: they are there when the page is.
- **The finished, still page is the default.** Every animation sits inside `prefers-reduced-motion: no-preference`, and the scroll-driven ones inside a check for browser support, so a visitor who asked for reduced motion, or whose browser lacks scroll-driven animations, sees the complete page with nothing hidden. Content never depends on JavaScript to become visible.
- The booking button is fully visible within about half a second of the page appearing.

### Logo

The name itself, in the display face: "TRAILMARK ADMISSIONS" in bold condensed capitals with wide tracking (`src/components/site/Logo.tsx`). On a narrow bar it stacks on two lines. The double trail blaze (a bone lower blaze and a lamp upper blaze stepped to the right, which on a marked trail means "the path turns here") is kept for small places: the browser tab, the sign-in pages and the share image. It is a working mark drawn in code, not a commissioned logo.

## Accessibility is part of the brand

Target: WCAG 2.2 AA. Contrast ratios above are checked by an automated audit on every page type (`npm run a11y`). Focus rings are lamp-coloured and always visible (night-coloured on a plate of bone). Controls on public pages are at least 44px tall, including each founder's phone and email links on a phone; compact dashboard buttons are at least 40px.
