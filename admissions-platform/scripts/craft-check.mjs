#!/usr/bin/env node
/**
 * Craft check: things a screenshot review misses because they happen at one width, in one language, on one page.
 * Against a running site it opens every public page in three languages at four widths and measures:
 *
 *   breaks  a word broken across two lines inside a headline, a figure ("$113,531", "1500–1570") split in two,
 *           or a full stop or comma stranded on a line of its own (the Chinese case)
 *   uneven  two columns side by side on a wide screen where one is much shorter and is not held in place (lg:sticky)
 *   tiny    text set smaller than 11px
 *   long    running text averaging more than 92 characters a line
 *   taps    on a phone, a link or control smaller than 40px that is not inside a sentence (listed, not counted as a failure:
 *           a link stretched over its row by ::after measures small here, and so do short words)
 *
 * It exits 1 if any of the first four is found.
 *   PLAYWRIGHT_CHROMIUM=/path/to/chromium node scripts/craft-check.mjs [baseUrl]
 *   LOCALES=en WIDTHS=390,1440 PAGES=/pricing,/services node scripts/craft-check.mjs   (to narrow a run)
 */
import { chromium } from "playwright";

const BASE = process.argv[2] || "http://localhost:3100";
const DEFAULT_PAGES = [
  "", "/founders", "/founders/justin-jeon", "/founders/taiyo-perlman", "/founders/brian-lee", "/pricing", "/services", "/services/essay-coaching",
  "/colleges", "/colleges/cornell", "/colleges/ucla", "/colleges/compare?c=cornell,ucla", "/faq", "/book", "/about", "/parents", "/students",
  "/international", "/methodology", "/how-it-works", "/tools", "/tools/readiness", "/tools/timeline", "/tools/score-planner", "/tools/checklist",
  "/resources", "/resources/sat-or-act", "/contact", "/login", "/signup", "/forgot-password", "/checkout/single-session", "/legal/privacy",
  "/data-methodology", "/photo-credits",
];
const PAGES = process.env.PAGES ? process.env.PAGES.split(",").map((s) => s.trim()) : DEFAULT_PAGES;
const LOCALES = (process.env.LOCALES || "en,zh,ko").split(",");
const WIDTHS = (process.env.WIDTHS || "320,390,768,1440").split(",").map(Number);

/* Runs in the page. */
function probe(width) {
  const out = { breaks: [], uneven: [], taps: [], tiny: [], long: [] };
  const visible = (e) => {
    const r = e.getBoundingClientRect();
    const cs = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && parseFloat(cs.opacity) > 0.05;
  };
  const name = (e) => {
    const cls = typeof e.className === "string" ? e.className.split(/\s+/).slice(0, 3).join(".") : "";
    return `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ""}.${cls}`.slice(0, 70);
  };
  const inClosedDetails = (e) => {
    const d = e.closest("details");
    return d && !d.open && !e.closest("summary");
  };

  // 1. A word or figure broken across lines inside a headline. Hyphens and dashes are fair places to break, so
  //    they end a word here; a colon or full stop stranded on the next line is not, so they are part of it.
  const WORD = /[A-Za-z\u00C0-\u024F\uAC00-\uD7A3$%0-9,.'’:;!?]{3,}/g;
  for (const h of document.querySelectorAll(".display, h1, h2, h3, .tab-title, .home-title, .home-beat__place, .scene__num")) {
    if (!visible(h) || inClosedDetails(h)) continue;
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      for (const m of node.nodeValue.matchAll(WORD)) {
        const range = document.createRange();
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        const lines = new Set([...range.getClientRects()].filter((r) => r.width > 0.5).map((r) => Math.round(r.top / 4)));
        if (lines.size > 1) out.breaks.push(`${m[0]} in ${name(h)}`);
      }
    }
  }

  // 1b. A line of a headline that is nothing but punctuation: a full stop or comma stranded on a line of its own.
  //     (Chinese has no spaces, so the word test above cannot see this.)
  const ONLY_MARKS = /^[\s。，、！？：；.,!?:;…]+$/;
  for (const h of document.querySelectorAll(".display, h1, h2, h3, .tab-title, .home-title, .home-beat__place")) {
    if (!visible(h) || inClosedDetails(h)) continue;
    const lines = new Map();
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement.closest(".sr-only")) continue;
      const text = node.nodeValue;
      for (let i = 0; i < text.length; i++) {
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const rect = range.getClientRects()[0];
        if (!rect || rect.width < 0.5) continue;
        const line = Math.round(rect.bottom / 6);
        lines.set(line, (lines.get(line) ?? "") + text[i]);
      }
    }
    if (lines.size < 2) continue;
    for (const line of lines.values()) {
      if (line.trim() && ONLY_MARKS.test(line)) out.breaks.push(`"${line.trim()}" alone on a line in ${name(h)}: ${h.textContent.trim().slice(0, 24)}`);
    }
  }

  // 2. Two columns on a wide screen, one much shorter than the other and not held in place.
  if (width >= 1024) {
    const contentHeight = (k) => {
      const top = k.getBoundingClientRect().top;
      let bottom = top;
      for (const d of k.querySelectorAll("*")) if (visible(d)) bottom = Math.max(bottom, d.getBoundingClientRect().bottom);
      return bottom - top;
    };
    for (const g of document.querySelectorAll('main .grid, main [class*="grid-cols"]')) {
      const cs = getComputedStyle(g);
      if (cs.display !== "grid" || cs.gridTemplateColumns.split(" ").filter(Boolean).length !== 2) continue;
      const kids = [...g.children].filter(visible);
      if (kids.length !== 2) continue;
      const heights = kids.map(contentHeight);
      const lo = Math.min(...heights);
      const hi = Math.max(...heights);
      const short = kids[heights.indexOf(lo)];
      const held = getComputedStyle(short).position === "sticky";
      if (hi > 520 && hi - lo > 340 && lo < hi * 0.55 && !held) out.uneven.push(`${Math.round(lo)} vs ${Math.round(hi)} ${name(g)} short=${name(short)}`);
    }
  }

  // 3. Tap targets on a phone. A link inside a sentence is exempt (its size is set by the line).
  if (width <= 480) {
    for (const e of document.querySelectorAll("a[href], button, [role=tab], [role=radio], summary, select, input:not([type=hidden])")) {
      if (!visible(e) || inClosedDetails(e) || e.closest(".sr-only") || e.closest("[aria-hidden=true]")) continue;
      const parent = e.parentElement;
      const inSentence =
        getComputedStyle(e).display === "inline" &&
        parent &&
        /^(P|LI|SPAN|DD|TD|FIGCAPTION|SMALL)$/.test(parent.tagName) &&
        parent.textContent.trim().length > e.textContent.trim().length + 8;
      if (inSentence) continue;
      if (e.matches("input[type=checkbox], input[type=radio]")) {
        const label = e.closest("label");
        if (label && label.getBoundingClientRect().height >= 40) continue;
      }
      const r = e.getBoundingClientRect();
      if (r.height < 40 || r.width < 40) {
        const text = (e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 26);
        out.taps.push(`${Math.round(r.width)}x${Math.round(r.height)} "${text}" ${name(e)}`);
      }
    }
  }

  // 4. Tiny text, and 5. over-long lines of running text.
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const p = node.parentElement;
    if (!p || !node.nodeValue.trim() || seen.has(p)) continue;
    if (!visible(p) || p.closest(".sr-only, script, style, [aria-hidden=true]") || inClosedDetails(p)) continue;
    seen.add(p);
    const size = parseFloat(getComputedStyle(p).fontSize);
    if (size < 10.9) out.tiny.push(`${size}px "${node.nodeValue.trim().slice(0, 30)}" ${name(p)}`);
    if (width >= 1024 && /^(P|LI|DD)$/.test(p.tagName)) {
      const range = document.createRange();
      range.selectNodeContents(p);
      const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
      const chars = p.textContent.trim().length;
      if (lines >= 3 && chars / lines > 92) out.long.push(`${Math.round(chars / lines)}ch "${p.textContent.trim().slice(0, 30)}" ${name(p)}`);
    }
  }
  return out;
}

const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {});
const found = {};
const errors = [];
let views = 0;
for (const w of WIDTHS) {
  const phone = w < 500;
  const ctx = await browser.newContext({ viewport: { width: w, height: phone ? 844 : 900 }, reducedMotion: "reduce", isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  page.on("console", (m) => {
    if (m.type() === "error" && !/404|Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 120));
  });
  for (const loc of LOCALES) {
    for (const path of PAGES) {
      await page.goto(`${BASE}/${loc}${path}`, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(120);
      views++;
      const r = await page.evaluate(probe, w);
      for (const [kind, items] of Object.entries(r)) {
        for (const it of items) (found[`${kind} | ${it}`] ??= new Set()).add(`${loc}${path || "/"}@${w}`);
      }
    }
  }
  await ctx.close();
}
await browser.close();

const rows = Object.entries(found).sort((a, b) => a[0].localeCompare(b[0]));
const count = { breaks: 0, uneven: 0, tiny: 0, long: 0, taps: 0 };
for (const [k] of rows) count[k.split(" | ")[0]]++;
for (const [k, where] of rows) {
  const list = [...where];
  console.log(`${k}  ← ${list.slice(0, 4).join(" ")}${list.length > 4 ? ` (+${list.length - 4})` : ""}`);
}
if (errors.length) console.log(`console errors: ${[...new Set(errors)].slice(0, 5).join(" || ")}`);
const failures = count.breaks + count.uneven + count.tiny + count.long + errors.length;
console.log(`\ncraft check: ${views} page views. Broken words or figures ${count.breaks}, uneven columns ${count.uneven}, tiny text ${count.tiny}, over-long lines ${count.long}, console errors ${errors.length}. Small tap targets listed: ${count.taps}.`);
process.exit(failures ? 1 : 0);
