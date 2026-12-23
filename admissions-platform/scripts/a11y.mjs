#!/usr/bin/env node
/**
 * Automated accessibility check (axe-core, WCAG 2.0–2.2 A and AA rules).
 *   node scripts/a11y.mjs [baseUrl] [path…]
 * With no arguments it checks one page of every public type on http://localhost:3100 (the `npm run start:e2e` server).
 * WIDTH=390 checks the phone layout. LOGIN=email signs in first (demo password unless LOGIN_PASSWORD is set).
 * Automated checks find only part of what matters; see docs/TESTING_REPORT.md for the manual checks.
 */
import { chromium } from "playwright";
import { createRequire } from "node:module";

const DEFAULT_PATHS = [
  "/en", "/zh", "/ko", "/en/about", "/en/founders", "/en/founders/justin-jeon", "/en/methodology", "/en/services", "/en/services/essay-coaching",
  "/en/pricing", "/en/how-it-works", "/en/parents", "/en/students", "/en/international", "/en/colleges", "/en/colleges/cornell", "/en/colleges/ucla", "/en/colleges/compare?c=cornell,ucla",
  "/en/tools", "/en/tools/readiness", "/en/tools/timeline", "/en/tools/score-planner", "/en/tools/checklist", "/en/resources", "/en/resources/sat-or-act",
  "/en/faq", "/en/book", "/en/contact", "/en/legal/privacy", "/en/data-methodology", "/en/photo-credits", "/en/login", "/en/signup", "/en/forgot-password", "/en/checkout/single-session",
];
const args = process.argv.slice(2);
const base = args[0] || "http://localhost:3100";
const paths = args.length > 1 ? args.slice(1) : DEFAULT_PATHS;
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const width = Number(process.env.WIDTH || 1280);
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {});
const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce", bypassCSP: true });
const page = await ctx.newPage();
if (process.env.LOGIN) {
  await page.goto(`${base}/en/login`);
  await page.fill("#email", process.env.LOGIN);
  await page.fill("#password", process.env.LOGIN_PASSWORD || "trailmark-demo-2026");
  await Promise.all([page.waitForURL(/\/dashboard/), page.click('button[type="submit"]')]);
}
let total = 0;
for (const p of paths) {
  await page.goto(base + p, { waitUntil: "load" });
  await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
  await page.addScriptTag({ path: axePath });
  const result = await page.evaluate(() => window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } }));
  total += result.violations.length;
  console.log(`${result.violations.length ? "✗" : "✓"} ${p}  (${result.passes.length} rules passed${result.violations.length ? `, ${result.violations.length} failed` : ""})`);
  for (const v of result.violations) {
    console.log(`    ${v.impact ?? "?"}  ${v.id}: ${v.help}  [${v.nodes.length} element${v.nodes.length === 1 ? "" : "s"}]`);
    for (const n of v.nodes.slice(0, 3)) console.log(`      ${n.target.join(" ")}\n        ${(n.failureSummary ?? "").split("\n").slice(1, 3).join(" ").trim().slice(0, 220)}`);
  }
}
await browser.close();
console.log(total ? `\n${total} rule failure(s).` : "\nNo automated accessibility failures.");
process.exit(total ? 2 : 0);
