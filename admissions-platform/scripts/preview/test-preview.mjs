#!/usr/bin/env node
/**
 * Opens the offline preview file the way a person would (straight from disk, at three widths, and
 * inside a sandboxed frame with no storage or cookies) and checks that pages, links and the
 * interactive parts work with no network requests and no console errors.
 *   node scripts/preview/test-preview.mjs /absolute/path/to/Trailmark_site_preview.html
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const FILE = path.resolve(process.argv[2] ?? "Trailmark_site_preview.html");
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {});
let failures = 0;
const check = (ok, label, extra = "") => {
  console.log(`${ok ? "✓" : "✗"} ${label}${extra ? " — " + extra : ""}`);
  if (!ok) failures++;
};

async function run(label, open, width) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  const requests = [];
  page.on("request", (r) => {
    if (!/^(file|data|blob|about):/.test(r.url())) requests.push(r.url());
  });
  const f = await open(page);
  const root = f.locator("#pv-root");
  await f.locator("#pv-pages:not([disabled])").waitFor({ timeout: 20000 });
  // The headline is set in capitals by CSS, and innerText reports it that way, so read the words as written.
  const h1 = async () => ((await root.locator("h1").first().textContent()) ?? "").replace(/\s+/g, " ").trim();
  const step = async (name, fn) => {
    try {
      await fn();
    } catch (e) {
      check(false, name, String(e.message ?? e).split("\n")[0]);
    }
  };
  const goTo = (name) => f.locator("#pv-pages").selectOption({ label: name });

  console.log(`\n== ${label} (${width}px)`);
  check((await h1()).startsWith("We just went through"), "home renders", await h1());

  // ---- the interactive parts of the homepage ----
  await step("service tabs", async () => {
    await root.getByRole("tablist", { name: "Services" }).getByRole("tab", { name: "Essay coaching" }).click();
    const text = await root.getByRole("tabpanel", { name: "Essay coaching" }).innerText();
    check(/feedback on every draft/.test(text), "service tabs switch");
  });
  await step("college map", async () => {
    await root.getByLabel("Choose a college").selectOption({ label: "University of Michigan–Ann Arbor" });
    const card = root.locator("article[aria-live]").filter({ hasText: "Ann Arbor" });
    check(/Admit rate/i.test(await card.innerText()), "college map shows the chosen college");
    await card.getByRole("link", { name: "See the full profile" }).click();
    check(/Michigan/.test(await h1()), "…and its link opens the college page", await h1());
    await f.locator("#pv-back").click();
  });
  await step("cost explorer", async () => {
    const rows = root.locator("ol[aria-live] > li");
    const before = await rows.first().innerText();
    await root.getByRole("radiogroup", { name: "Family income" }).getByRole("radio", { name: "Over $110,000" }).click();
    await page.waitForTimeout(100);
    check((await rows.first().innerText()) !== before, "cost explorer responds to the income bracket");
  });
  await step("header contact or phone menu", async () => {
    const contact = root.locator("header").getByRole("button", { name: "Contact" });
    if (await contact.isVisible()) {
      await contact.click();
      check(await root.locator("header").getByRole("link", { name: /785-409-0871/ }).isVisible(), "header contact panel opens");
      await page.keyboard.press("Escape");
    }
    const menu = root.locator("header").getByRole("button", { name: "Menu" });
    if (await menu.isVisible()) {
      await menu.click();
      const dialog = root.getByRole("dialog", { name: "Menu" });
      check(await dialog.isVisible(), "phone menu opens");
      await dialog.getByRole("link", { name: "Pricing", exact: true }).click();
      check(/pric/i.test(await h1()), "…and its links work", await h1());
      await f.locator("#pv-back").click();
    }
  });
  await step("first-session picker", async () => {
    const picker = root.getByRole("radiogroup", { name: "What would help most?" });
    await picker.getByRole("radio", { name: "A trial lesson" }).click();
    check((await picker.getByRole("radio", { name: "A trial lesson" }).getAttribute("aria-checked")) === "true", "first-session picker switches to a trial lesson");
    await root.getByRole("link", { name: "Choose a time" }).click();
    check(/Pick a time/i.test(await h1()), "…and leads to the booking page", await h1());
    await f.locator("#pv-back").click();
  });

  // ---- moving around ----
  await step("navigation", async () => {
    await root.locator('footer a[href="/en/pricing"]').first().click();
    check(/pric/i.test(await h1()), "footer link opens pricing", await h1());
    await f.locator("#pv-back").click();
    check((await h1()).startsWith("We just went through"), "back returns home");
    await goTo("Founders");
    check(/Three students/.test(await h1()), "page list opens founders", await h1());
    check(await root.locator("main img").first().evaluate((i) => i.complete && i.naturalWidth > 0), "founder photo displays");
    await root.locator('a[href="/en/founders/justin-jeon"]').first().click();
    check(/Justin/.test(await h1()), "founder profile opens", await h1());
    await f.locator('#pv-lang button[data-l="ko"]').click();
    check((await f.locator("html").getAttribute("lang")) === "ko", "language button switches to Korean", await h1());
    await f.locator('#pv-lang button[data-l="zh"]').click();
    check((await f.locator("html").getAttribute("lang")) === "zh-Hans", "…and to Chinese", await h1());
    await f.locator('#pv-lang button[data-l="en"]').click();
  });

  // ---- college explorer ----
  await step("college explorer", async () => {
    await goTo("College explorer");
    const links = () =>
      root.locator('main a[href^="/en/colleges/"]').evaluateAll((els) => new Set(els.map((e) => e.getAttribute("href").split("?")[0])).size);
    const before = await links();
    await root.getByRole("button", { name: /Show all \d+ colleges/ }).click();
    const after = await links();
    check(before < after && after >= 44, "explorer shows every college on request", `${before} → ${after}`);
    await root.locator('main input[type="search"]').fill("Cornell");
    await page.waitForTimeout(100);
    const found = await links();
    check(found >= 1 && found < 10, "explorer search narrows the list", String(found));
    await root.locator('a[href="/en/colleges/cornell"]').first().click();
    check(/Cornell/.test(await h1()), "college page opens", await h1());
  });

  // ---- a planning tool that saves to the browser (storage is blocked in the sandboxed frame) ----
  await step("checklist tool", async () => {
    await goTo("Application checklist");
    const select = root.locator("main select").first();
    const options = await select.locator("option").count();
    if (options > 1) await select.selectOption({ index: 1 });
    const add = root.locator('main form button[type="submit"]').first();
    if ((await root.locator('main input[type="checkbox"]').count()) === 0) {
      await root.locator("#custom-college").fill("Example College");
      await add.click();
    }
    const box = root.locator('main input[type="checkbox"]').first();
    await box.check();
    check(await box.isChecked(), "checklist ticks stay ticked");
  });

  // ---- sample accounts and things that need the server ----
  await step("sample accounts", async () => {
    await goTo("Parent dashboard");
    await goTo("Pricing");
    await root.locator('a[href^="/en/checkout/"]').first().click();
    check(!/sign in/i.test(await h1()), "a signed-in sample parent reaches checkout", await h1());
    await root.locator("form", { hasText: /^Sign out$/ }).first().locator("button").click().catch(() => {});

    await goTo("Book the free first session");
    const slot = root.locator("button.num[aria-pressed]").first();
    if (await slot.count()) {
      await slot.click();
      check(/running app/.test(await f.locator("#pv-toast").innerText()), "a control that needs the server says so");
    }

    await goTo("Student dashboard");
    check(/Hello, Demo/i.test(await root.innerText()), "sample student dashboard opens");
    const acct = await root.locator("header a").evaluateAll((els) => els.map((e) => e.textContent.trim()));
    check(acct.includes("Dashboard") && !acct.includes("Sign in"), "header offers the dashboard while signed in");
    check(/student signed in/i.test(await f.locator("#pv-tag").innerText()), "bar shows the sample account");
    await goTo("Administrator");
    check(/Audit/i.test(await root.innerText()), "administrator page opens");
    await root.locator("form", { hasText: /^Sign out$/ }).first().locator("button").click();
    check((await h1()).startsWith("We just went through") && /offline preview/i.test(await f.locator("#pv-tag").innerText()), "sign out returns to the public home");

    await goTo("Sign in");
    await root.locator('form button[type="submit"]').first().click();
    check(/sample dashboard/.test(await f.locator("#pv-toast").innerText()), "sign-in form explains itself");
  });

  const overflow = await f.locator("html").evaluate((el) => el.scrollWidth - el.clientWidth);
  check(overflow <= 1, "no horizontal overflow", `${overflow}px`);
  check(errors.length === 0, "no console errors", errors.slice(0, 3).join(" | "));
  check(requests.length === 0, "no network requests", requests.slice(0, 3).join(" | "));
  await goTo("Home");
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${FILE}.${label}-${width}.png` });
  await ctx.close();
}

const direct = async (page) => {
  await page.goto("file://" + FILE);
  return page;
};
await run("file", direct, 1440);
await run("file", direct, 700);
await run("file", direct, 390);
// The way an app is likely to show it: inside a sandboxed frame with no origin of its own.
const wrapper = path.join(path.dirname(FILE), "sandbox-wrapper.html");
await writeFile(wrapper, `<!doctype html><body style="margin:0"><iframe id="f" sandbox="allow-scripts" src="${path.basename(FILE)}" style="border:0;width:100vw;height:100vh"></iframe></body>`);
await run("sandboxed-frame", async (page) => {
  await page.goto("file://" + wrapper);
  return page.frameLocator("#f");
}, 900);
await browser.close();
console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
