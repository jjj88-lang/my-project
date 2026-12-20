#!/usr/bin/env node
/**
 * Cuts the Korean and Chinese headline faces down to what the site uses.
 *   npm run build-fonts            (needs the site running: npm run start:e2e)
 *   BASE=http://localhost:3200 node scripts/build-display-fonts.mjs
 *
 * Headlines are set in a condensed Latin face that has no Hangul or Han characters, so each of those
 * languages gets a display face of its own: Black Han Sans (Korean) and ZCOOL QingKe HuangYou (Simplified
 * Chinese), both under the SIL Open Font License. A whole CJK font is far too large to send, so this script
 * opens every Korean and Chinese page listed in the sitemap, collects the characters that are actually set in
 * the display face, and writes two files per language:
 *   core: the characters used in headlines on those pages (preloaded on that language's pages)
 *   rest: Korean, every other glyph the font has; Chinese, every other character in the dictionary.
 *         Declared with a unicode-range, so a browser fetches it only if a headline needs one of them.
 * Output goes to public/fonts/ and is committed. Run it again when Korean or Chinese headlines change.
 */
import { chromium } from "playwright";
import { createRequire } from "node:module";
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public/fonts");
const BASE = process.env.BASE || "http://localhost:3100";

const FACES = {
  ko: { family: "Trailmark Display KR", pkg: "@fontsource/black-han-sans", file: "black-han-sans-korean-400-normal.woff2", script: /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/, restFromFont: true },
  zh: { family: "Trailmark Display SC", pkg: "@fontsource/zcool-qingke-huangyou", file: "zcool-qingke-huangyou-chinese-simplified-400-normal.woff2", script: /[\u3400-\u4DBF\u4E00-\u9FFF]/, restFromFont: false },
};
/** CJK punctuation and full-width forms: set in the display face too when a headline uses them. */
const PUNCT = /[\u3000-\u303F\uFF00-\uFFEF]/;
/** Pages that are not in the sitemap but do set headlines. */
const EXTRA = ["/login", "/signup", "/forgot-password", "/book", "/checkout/single-session", "/no-such-page"];

const dictionaryChars = (locale) => {
  const set = new Set();
  const dir = path.join(ROOT, "src/content", locale);
  for (const f of readdirSync(dir)) for (const ch of readFileSync(path.join(dir, f), "utf8")) set.add(ch);
  return set;
};

/** U+AC00-AC03,U+AC10: the shortest way to write a set of code points. */
function unicodeRange(chars) {
  const cps = [...new Set([...chars].map((c) => c.codePointAt(0)))].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < cps.length; i++) {
    let j = i;
    while (j + 1 < cps.length && cps[j + 1] === cps[j] + 1) j++;
    const hex = (n) => n.toString(16).toUpperCase();
    out.push(j > i ? `U+${hex(cps[i])}-${hex(cps[j])}` : `U+${hex(cps[i])}`);
    i = j;
  }
  return out.join(",");
}

const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {});
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" })).newPage();
const sitemap = await (await page.request.get(`${BASE}/sitemap.xml`)).text();
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
mkdirSync(OUT, { recursive: true });

for (const [locale, face] of Object.entries(FACES)) {
  const paths = [...new Set([...listed.filter((p) => p === `/${locale}` || p.startsWith(`/${locale}/`)), ...EXTRA.map((p) => `/${locale}${p}`)])];
  const used = new Set();
  for (const p of paths) {
    await page.goto(BASE + p, { waitUntil: "domcontentloaded" });
    const text = await page.evaluate((family) => {
      let out = "";
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.nodeValue.trim() || !n.parentElement) continue;
        if (getComputedStyle(n.parentElement).fontFamily.includes(family)) out += n.nodeValue;
      }
      return out;
    }, face.family);
    for (const ch of text) if (face.script.test(ch) || PUNCT.test(ch)) used.add(ch);
  }

  const source = readFileSync(require.resolve(`${face.pkg}/files/${face.file}`));
  const core = [...used].join("");
  const dict = [...dictionaryChars(locale)].filter((c) => (face.script.test(c) || PUNCT.test(c)) && !used.has(c));
  const coreFont = await subsetFont(source, core, { targetFormat: "woff2" });
  writeFileSync(path.join(OUT, `display-${locale}-core.woff2`), coreFont);

  let restRange;
  let restFont;
  if (face.restFromFont) {
    // Everything else the font can draw: Korean names and other typed text then stay in one face.
    const fontkit = await import("fontkit").catch(() => null);
    const all = fontkit ? fontkit.create(source).characterSet.filter((cp) => cp > 0x2e7f).map((cp) => String.fromCodePoint(cp)) : dict;
    const rest = all.filter((c) => !used.has(c));
    restFont = await subsetFont(source, rest.join(""), { targetFormat: "woff2" });
    restRange = unicodeRange(rest);
  } else {
    restFont = await subsetFont(source, dict.join(""), { targetFormat: "woff2" });
    restRange = unicodeRange(dict);
  }
  writeFileSync(path.join(OUT, `display-${locale}-rest.woff2`), restFont);

  const rule = (file, range) => `@font-face{font-family:"${face.family}";font-style:normal;font-weight:400;font-display:swap;src:url(/fonts/${file}) format("woff2");unicode-range:${range}}`;
  writeFileSync(
    path.join(OUT, `display-${locale}.css`),
    `/* Generated by scripts/build-display-fonts.mjs. Do not edit by hand. */\n${rule(`display-${locale}-core.woff2`, unicodeRange(core))}\n${rule(`display-${locale}-rest.woff2`, restRange)}\n`,
  );
  copyFileSync(require.resolve(`${face.pkg}/LICENSE`), path.join(OUT, `OFL-${locale === "ko" ? "black-han-sans" : "zcool-qingke-huangyou"}.txt`));
  console.log(`${locale}: ${paths.length} pages, ${used.size} headline characters. core ${(coreFont.length / 1024).toFixed(0)} KB, rest ${(restFont.length / 1024).toFixed(0)} KB`);
}
await browser.close();
