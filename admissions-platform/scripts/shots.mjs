#!/usr/bin/env node
/**
 * Screenshot helper for visual review.
 *   node scripts/shots.mjs <outDir> <baseUrl> <width[,width…]> <path> [path…]
 * Reports console errors and horizontal overflow for every page it visits.
 * LOGIN=email (and optionally LOGIN_PASSWORD) signs in first, for dashboard pages. FULL=0 captures the first screen only.
 * Uses the system Chromium when PLAYWRIGHT_CHROMIUM is set (CI/sandbox), otherwise Playwright's default.
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const [outDir, base, widthsArg, ...paths] = process.argv.slice(2);
if (!outDir || !base || !widthsArg || paths.length === 0) {
  console.error("usage: node scripts/shots.mjs <outDir> <baseUrl> <widths> <path>…");
  process.exit(1);
}
const widths = widthsArg.split(",").map(Number);

async function signIn(page, baseUrl, email, password) {
  await page.goto(`${baseUrl}/en/login`);
  await page.fill("#email", email);
  await page.fill("#password", password);
  await Promise.all([page.waitForURL(/\/dashboard/), page.click('button[type="submit"]')]);
}
await mkdir(outDir, { recursive: true });
const fullPage = process.env.FULL !== "0";
const scale = Number(process.env.SCALE || 1);
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {});
let problems = 0;
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 700 ? 800 : 900 }, deviceScaleFactor: scale, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  if (process.env.LOGIN) await signIn(page, base, process.env.LOGIN, process.env.LOGIN_PASSWORD || "trailmark-demo-2026");
  const errors = [];
  page.on("console", (m) => m.type() === "error" && !/status of 404/.test(m.text()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  for (const p of paths) {
    errors.length = 0;
    const res = await page.goto(base + p, { waitUntil: "load" });
    await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const name = `${p.replace(/^\//, "").replace(/[\/?=&]/g, "_") || "home"}-${w}.png`;
    await page.screenshot({ path: path.join(outDir, name), fullPage });
    const flags = [res?.status() !== 200 ? `HTTP ${res?.status()}` : "", overflow > 1 ? `overflow-x ${overflow}px` : "", errors.length ? `console: ${errors.join(" | ").slice(0, 300)}` : ""].filter(Boolean);
    if (flags.length) problems++;
    console.log(`${flags.length ? "✗" : "✓"} ${w}px ${p} ${flags.join("; ")}`);
  }
  await ctx.close();
}
await browser.close();
process.exit(problems ? 2 : 0);
