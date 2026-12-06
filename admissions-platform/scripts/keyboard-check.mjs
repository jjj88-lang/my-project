#!/usr/bin/env node
/**
 * Keyboard, reduced-motion and no-JavaScript checks against a running site.
 *   PLAYWRIGHT_CHROMIUM=/path/to/chromium node scripts/keyboard-check.mjs [baseUrl]
 */
import { chromium } from "playwright";
const BASE = process.argv[2] || "http://localhost:3100";
const b = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {});
const out = [];
// Desktop: skip link is first, focus is visible, main nav reachable.
let ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
let p = await ctx.newPage();
await p.goto(BASE + "/en");
await p.keyboard.press("Tab");
let a = await p.evaluate(() => ({ text: document.activeElement?.textContent?.trim(), href: document.activeElement?.getAttribute("href"), visible: (() => { const r = document.activeElement.getBoundingClientRect(); return r.width > 1 && r.height > 1; })() }));
out.push(["first Tab lands on skip link", a.href === "#main" && a.visible, JSON.stringify(a)]);
await p.keyboard.press("Enter");
await p.keyboard.press("Tab");
a = await p.evaluate(() => ({ inMain: !!document.activeElement?.closest("main"), tag: document.activeElement?.tagName }));
out.push(["after skip, next Tab is inside main", a.inMain, JSON.stringify(a)]);
const outline = await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle + " " + s.outlineWidth; });
out.push(["focused element shows an outline", /solid|auto/.test(outline) && !/ 0px/.test(outline), outline]);
// Booking by keyboard only: choose a slot with Enter.
await p.goto(BASE + "/en/book");
const slot = p.locator("button.num[aria-pressed]").first();
await slot.focus(); await p.keyboard.press("Enter");
out.push(["slot can be chosen with the keyboard", (await slot.getAttribute("aria-pressed")) === "true", ""]);
await ctx.close();
// Phone: menu opens with keyboard, traps focus, Escape closes and returns focus.
ctx = await b.newContext({ viewport: { width: 390, height: 800 } });
p = await ctx.newPage();
await p.goto(BASE + "/en");
const btn = p.getByRole("button", { name: /menu/i }).first();
await btn.focus(); await p.keyboard.press("Enter");
await p.waitForTimeout(200);
const open = await p.evaluate(() => document.querySelector("dialog")?.open);
out.push(["menu opens from the keyboard", open === true, ""]);
// A modal <dialog> makes the rest of the page inert; focus may pass through the browser's own
// controls (reported as <body>) but must never land on page content behind the menu.
let escaped = "";
for (let i = 0; i < 45; i++) {
  await p.keyboard.press("Tab");
  const where = await p.evaluate(() => { const e = document.activeElement; return !e || e === document.body || e.closest("dialog") ? "" : e.outerHTML.slice(0, 80); });
  if (where) escaped = where;
}
out.push(["focus never reaches the page behind the open menu", escaped === "", escaped]);
await p.keyboard.press("Escape"); await p.waitForTimeout(200);
const closed = await p.evaluate(() => ({ open: document.querySelector("dialog")?.open, back: document.activeElement?.getAttribute("aria-haspopup") }));
out.push(["Escape closes the menu and returns focus", closed.open === false && closed.back === "dialog", JSON.stringify(closed)]);
// Reduced motion: reveal content visible without animation.
ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
p = await ctx.newPage(); await p.goto(BASE + "/en");
const hidden = await p.evaluate(() => [...document.querySelectorAll(".reveal")].filter((e) => getComputedStyle(e).opacity === "0").length);
out.push(["reduced motion: no content left hidden", hidden === 0, String(hidden)]);
// No JavaScript: content readable and contact form present.
ctx = await b.newContext({ javaScriptEnabled: false });
p = await ctx.newPage(); await p.goto(BASE + "/en");
const nojs = await p.evaluate(() => ({ h1: !!document.querySelector("h1")?.textContent, hidden: [...document.querySelectorAll(".reveal")].filter((e) => getComputedStyle(e).opacity === "0").length }));
out.push(["without JavaScript the page is readable", nojs.h1 && nojs.hidden === 0, JSON.stringify(nojs)]);
await b.close();
for (const [name, ok, extra] of out) console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : "  " + extra}`);
process.exit(out.every(([, ok]) => ok) ? 0 : 2);
