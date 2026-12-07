import { expect, test } from "@playwright/test";
import { alertBox, pickSlot, signIn, unique } from "./helpers";

test("a family can book, reschedule and cancel a complimentary first session", async ({ page }) => {
  const email = unique("family");
  await page.goto("/en/book");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Pick a time");
  // A time on a later day, so the booking is far enough ahead to be rescheduled online.
  await pickSlot(page, 0, 2);
  await page.getByLabel("Your name").fill("Test Family");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Country where the student goes to school").fill("United States");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByRole("heading", { name: "You're booked." })).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();

  // The calendar file is real and describes this booking.
  const icsHref = await page.getByRole("link", { name: "Add to calendar" }).getAttribute("href");
  const ics = await page.request.get(icsHref as string);
  expect(ics.ok()).toBeTruthy();
  expect(await ics.text()).toContain("BEGIN:VEVENT");

  await page.getByRole("link", { name: "Manage this booking" }).click();
  await expect(page.getByText("Confirmed")).toBeVisible();
  const before = await page.locator("dd.text-lg").first().textContent();

  // Reschedule to a different time.
  await pickSlot(page, 1, 2);
  await page.getByRole("button", { name: "Move to this time" }).click();
  await expect(page).toHaveURL(/\/book\/manage\//);
  await expect(page.getByText("Confirmed")).toBeVisible();
  await expect(page.locator("dd.text-lg").first()).not.toHaveText(before ?? "");

  // Cancel.
  await page.getByRole("button", { name: "Yes, cancel it" }).click();
  await expect(page.getByText("This booking has been cancelled")).toBeVisible();
});

test("a booked time disappears for the next visitor", async ({ browser }) => {
  const a = await browser.newPage();
  const b = await browser.newPage();
  // Both visitors narrow the choice to one founder, so they are looking at the same calendar.
  for (const p of [a, b]) {
    await p.goto("/en/book");
    await p.getByRole("button", { name: "Taiyo Perlman" }).click();
  }
  const label = await pickSlot(a, 0);
  await pickSlot(b, 0);
  for (const [p, name] of [[a, "First"], [b, "Second"]] as const) {
    await p.getByLabel("Your name").fill(`${name} Family`);
    await p.getByLabel("Email address").fill(unique(name.toLowerCase()));
    await p.getByLabel("Country where the student goes to school").fill("United States");
    await p.getByRole("checkbox").check();
  }
  await a.getByRole("button", { name: "Confirm booking" }).click();
  await expect(a.getByRole("heading", { name: "You're booked." })).toBeVisible();
  // The second visitor still has the stale page open and tries the same time.
  await b.getByRole("button", { name: "Confirm booking" }).click();
  await expect(alertBox(b)).toContainText("just taken");
  expect(label).not.toBe("");
  await a.close();
  await b.close();
});

test("booking validates required details and consent", async ({ page }) => {
  await page.goto("/en/book");
  await pickSlot(page, 2);
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(alertBox(page)).toContainText("check the highlighted fields");
  await expect(page.getByText("Please tick this box to continue.")).toBeVisible();
});

test("the confirmation email is recorded in the admin outbox", async ({ page }) => {
  await signIn(page, "justin@trailmark.test");
  await page.goto("/en/dashboard/admin");
  await expect(page.getByRole("heading", { name: "Email outbox" })).toBeVisible();
  await expect(page.getByText(/Your call is booked/).first()).toBeVisible();
});
