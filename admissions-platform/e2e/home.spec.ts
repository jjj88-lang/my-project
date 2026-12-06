import { expect, test } from "@playwright/test";

test("the homepage offers the complimentary first session and the founders' contact details", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("We just went through it.");
  await expect(page.getByRole("banner").getByRole("link", { name: /free first session/i })).toBeVisible();

  // Each founder's phone number and email address are real links.
  await expect(page.locator('a[href="tel:+17854090871"]').first()).toBeAttached();
  await expect(page.locator('a[href="mailto:tdp46@cornell.edu"]').first()).toBeAttached();
  await expect(page.locator('a[href="tel:+16073795875"]').first()).toBeAttached();

  // The header contact button opens the same details and closes with Escape.
  const contact = page.getByRole("banner").getByRole("button", { name: "Contact" });
  await contact.click();
  await expect(page.getByRole("banner").getByRole("link", { name: /785-409-0871/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("banner").getByRole("link", { name: /785-409-0871/ })).toBeHidden();
});

test("choosing a trial lesson carries through to the booking form", async ({ page }) => {
  await page.goto("/en");
  const picker = page.getByRole("radiogroup", { name: "What would help most?" });
  await picker.scrollIntoViewIfNeeded();
  await expect(picker.getByRole("radio", { name: "A planning call" })).toHaveAttribute("aria-checked", "true");
  await picker.getByRole("radio", { name: "A trial lesson" }).click();
  await expect(picker.getByRole("radio", { name: "A trial lesson" })).toHaveAttribute("aria-checked", "true");
  await page.getByRole("link", { name: "Choose a time" }).click();
  await expect(page).toHaveURL(/\/en\/book\?focus=lesson/);
  await expect(page.locator("#topic")).toHaveValue("lesson_test");
});

test("the service tabs, college map and cost explorer respond to the visitor", async ({ page }) => {
  await page.goto("/en");

  // Service tabs.
  const tabs = page.getByRole("tablist", { name: "Services" });
  await tabs.scrollIntoViewIfNeeded();
  await tabs.getByRole("tab", { name: "Essay coaching" }).click();
  await expect(page.getByRole("tabpanel", { name: "Essay coaching" })).toContainText("feedback on every draft");

  // College map: the list is the keyboard route to every college.
  const list = page.getByLabel("Choose a college");
  await list.scrollIntoViewIfNeeded();
  await list.selectOption({ label: "University of Michigan–Ann Arbor" });
  const card = page.locator("article[aria-live]").filter({ hasText: "Ann Arbor" });
  await expect(card).toContainText("Admit rate");
  await expect(card.getByRole("link", { name: "See the full profile" })).toHaveAttribute("href", "/en/colleges/michigan");
  await page.getByRole("button", { name: "Northeast" }).click();
  await expect(page.getByRole("button", { name: "Northeast" })).toHaveAttribute("aria-pressed", "true");

  // Cost explorer: changing the income bracket changes the figures.
  const income = page.getByRole("radiogroup", { name: "Family income" });
  await income.scrollIntoViewIfNeeded();
  const rows = page.locator("ol[aria-live] > li");
  const before = await rows.first().innerText();
  await income.getByRole("radio", { name: "Over $110,000" }).click();
  await expect(income.getByRole("radio", { name: "Over $110,000" })).toHaveAttribute("aria-checked", "true");
  await expect.poll(async () => rows.first().innerText()).not.toBe(before);
  await page.getByRole("button", { name: /Show all \d+ colleges/ }).click();
  await expect.poll(async () => rows.count()).toBeGreaterThan(30);
});

test("the homepage reads correctly in Chinese and Korean", async ({ page }) => {
  await page.goto("/zh");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
  await expect(page.getByRole("banner").getByRole("link", { name: /免费首次课程/ })).toBeVisible();
  await page.goto("/ko");
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  await expect(page.getByRole("banner").getByRole("link", { name: /무료 첫 수업/ })).toBeVisible();
});
