# Localization

Last updated: 2026-12-06

## Status

| Locale | Route | Status | Coverage |
| --- | --- | --- | --- |
| English | `/en` | Source | 2,665 strings |
| Simplified Chinese | `/zh` (`lang="zh-Hans"`) | **Machine draft, not yet reviewed by a fluent speaker** | 2,531 of 2,665 (95.0%) |
| Korean | `/ko` | **Machine draft, not yet reviewed by a fluent speaker** | 2,531 of 2,665 (95.0%) |

The 134 untranslated strings are the bodies of the legal documents (`legal.docs`). They are left in English on purpose: the English text is itself an unreviewed draft, and translating a contract before counsel has approved it would create two unreviewed versions that can disagree. Chinese and Korean visitors see a note that the English version governs.

Two other things stay in English in every language: proper nouns (colleges, programs, honors), and the short descriptions of other companies' published prices on the pricing page, which quote English-language sources.

The status lives in `translationStatus` in `src/i18n/config.ts`. While a locale is not `reviewed`, the footer says the translation is a draft. Change the value only after a fluent reviewer signs off.

**Launch blocker:** a fluent Chinese reader and a fluent Korean reader must review every page before those locales are promoted. Brian can review Korean. Nobody on the team reads Chinese at a professional level, so that review must be commissioned.

## What the business can honestly offer in each language

- **Korean:** site in Korean; calls in Korean with Brian (fluent) only. Justin's Korean is conversational, and the site does not offer Korean-language sessions with him.
- **Chinese:** site in Chinese so parents can read it; **all calls are in English.** No founder speaks Chinese. The Chinese pages say this plainly (FAQ, international page, and the language choice on the booking form). Do not remove those statements.

## How it works

- `src/app/[locale]/…`: every page takes the locale from the URL. `src/proxy.ts` redirects `/path` to the saved preference (cookie `locale`), else the best `Accept-Language` match, else English.
- `src/content/en/*.ts` is the source. `src/content/zh/*.ts` and `src/content/ko/*.ts` export partial objects with the same shape; the loader deep-merges them over English, so a missing string falls back to English rather than breaking the page.
- Namespaces: `site`, `home`, `founders`, `pricing`, `pages`, `services`, `colleges`, `tools`, `resources`, `legal`, `app`.
- Dates, times and numbers use `Intl` with `dateLocale` from `localeMeta`. Booking times are shown in the visitor's time zone, with the zone named.
- Emails are sent in the recipient's locale and time zone (a mentor receives the notice in their own language even when the family booked in another).
- SEO: each page emits `hreflang` alternates (`en`, `zh-Hans`, `ko`, `x-default`), a canonical URL per locale, and the sitemap lists every locale.

## Checking structure

```bash
npm run i18n:check
```

Fails if a translation has a key English lacks, drops or adds a `{placeholder}`, changes the length of a list, changes a number that must match (prices, counts), or alters an id-like value (slugs, URLs). It also reports coverage. Run it after editing any content file. The same checks run in `npm test`.

## Typography

CJK text does not behave like Latin text, so `src/app/globals.css` adds rules per language:

- Headlines have a display face per script, because the Latin headline face (Sofia Sans Extra Condensed) has no Hangul or Han characters: **Black Han Sans** for Korean and **ZCOOL QingKe HuangYou** for Simplified Chinese, both under the SIL Open Font License. Latin words, names and figures inside a Korean or Chinese headline still come from the Latin face.
- Chinese headlines break between characters with `line-break: strict`, so punctuation cannot start a line; lines are balanced in length but can fall inside a phrase. Korean headlines break between words only. A fluent reader should look at the Chinese headline breaks on a phone; where one reads badly, reword or shorten the headline; do not go back to `keep-all`.
- Headlines in both languages are set at weight 800 with `font-synthesis-weight: none`. The Korean and Chinese faces have a single weight and are drawn as they are; the setting only affects the Latin letters and figures inside the same headline, which would otherwise be thin.
- A whole CJK font is too large to send, so `npm run build-fonts` (with the site running) opens every Korean and Chinese page in the sitemap, collects the characters actually set in headlines, and writes two files per language to `public/fonts/`: `core` (those characters; preloaded) and `rest` (Korean: every other glyph the font has; Chinese: every other character in the dictionary; fetched only if a headline needs one). **Run it again whenever Korean or Chinese headlines change**, and commit the output. A headline character in neither file falls back to the system font, which looks mismatched.
- Running text, and all headlines on signed-in pages (class `plain-cjk` on the dashboard layout), use the reader's system fonts.
- Chinese headlines break only at punctuation (`word-break: keep-all`), so a word is never split across lines. Korean text breaks at spaces.
- Headline sizes are cut separately for Chinese and Korean: the Latin face is condensed and set very large, while CJK glyphs are full width, so the same size would run off the screen. Capitals do not apply.
- Italic emphasis is turned off (CJK has no true italic); emphasis is carried by colour.
- Eyebrow labels use less letter-spacing.

Every public page was checked for horizontal overflow at 320, 390, 768 and 1440 pixels in both languages.

## Voice decisions made in translation (for the reviewer)

These were judgement calls. A reviewer should confirm or change them consistently.

**Chinese**
- Parents are addressed as 您; student-facing pages use 你.
- "Proposed" prices and policies are 拟定 (not 建议), to signal "drafted, awaiting approval".
- "Reach / target / likely" are 冲刺校 / 匹配校 / 稳妥校.
- Hero line: 这条路，我们刚刚走过。现在，换我们来带路。
- "Mentor" is 导师; "mentorship" is 辅导, to avoid the agency connotation of 中介 or 顾问.
- College names keep the English name on first mention alongside the common Chinese name.
- "Complimentary first session" is 免费首次课程 everywhere (header button, pricing, booking). The two kinds are 规划通话 (planning call) and 体验课 (trial lesson).
- The essay pages say what we do (选题、结构、对每一稿的反馈); the earlier 绝不代写 wording was removed at the founders' request. A reviewer should check the new sentences do not read as an offer to write essays.

**Korean**
- Parent- and policy-facing copy uses 합니다체; student-facing tools and the dashboard use 해요체.
- "Proposed" is 잠정 or 제안 단계, never 확정.
- "Reach / target / likely" are 상향 / 적정 / 안정.
- Hero line: 저희가 방금 지나온 길입니다. 이제 여러분의 길잡이가 되어 드리겠습니다.
- "Admissions consulting" is 입시 멘토링 rather than 컨설팅, to match the positioning (mentors, not consultants).
- US-specific terms (Common App, Early Decision, FAFSA) stay in English with a short Korean gloss on first use.
- "Complimentary first session" is 무료 첫 수업 everywhere. The two kinds are 계획 상담 (planning call) and 체험 수업 (trial lesson).
- The essay pages say what we do (주제, 구조, 모든 초안에 대한 피드백); the earlier "대신 쓰지 않습니다" wording was removed at the founders' request. A reviewer should check the new sentences do not read as an offer to write essays.

## Things a reviewer should look at first

1. The home page (hero, first-session picker, map and cost explorer labels) and the pricing page, in both languages. The home page was rewritten on 6 December 2026 and its translations are new machine drafts.
2. Every sentence about what we do not promise (no guarantee of admission). The meaning must not soften in translation.
3. The parent page and the under-18 account rules.
4. Founder profiles: honors and program names should stay in English.
5. Error messages in forms.

## Adding a language

1. Add the code to `locales` and `localeMeta` in `src/i18n/config.ts`.
2. Create `src/content/<code>/` with an `index.ts` (copy `ko/index.ts`) and translate namespace by namespace. Untranslated namespaces fall back to English.
3. Register it in `src/i18n/dictionaries.ts`.
4. Add typography rules if the script needs them, then run `npm run i18n:check`, `npm run build` and the responsive screenshot script.

## Not yet tested

- **Reachability from mainland China.** Fonts are downloaded at build time and served from our own domain, and the site loads nothing from Google or other third parties at runtime, which avoids the usual blockers. But loading speed and availability from inside China depend on the host, and that has not been tested. Hosting inside China requires an ICP licence, which this business does not have.
- WeChat and KakaoTalk contact links. The `social` block in `src/brand.config.ts` has fields for them; they render only once filled in.
