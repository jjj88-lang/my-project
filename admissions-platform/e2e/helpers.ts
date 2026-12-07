import { expect, type Page } from "@playwright/test";

export const DEMO_PASSWORD = "trailmark-demo-2026";
export const unique = (prefix: string) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.test`;

export async function signIn(page: Page, email: string, password = DEMO_PASSWORD) {
  await page.goto("/en/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
}

export async function signOut(page: Page) {
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/en$/);
}

/**
 * Picks the nth open time on the booking page and returns its label. Pass `day` to choose a later
 * day first: the earliest open time can be less than 24 hours away, which is too close to reschedule.
 */
export async function pickSlot(page: Page, index = 0, day?: number) {
  if (day !== undefined) {
    const days = page.getByRole("group", { name: "Choose a day and time" }).getByRole("button");
    await days.nth(day).click();
    await expect(days.nth(day)).toHaveAttribute("aria-pressed", "true");
  }
  const slots = page.locator("button.num[aria-pressed]");
  await expect(slots.first()).toBeVisible();
  const slot = slots.nth(index);
  const label = (await slot.textContent()) ?? "";
  await slot.click();
  await expect(slot).toHaveAttribute("aria-pressed", "true");
  return label;
}

/** The form's error message. (Next.js also keeps an empty live region with role="alert" on every page.) */
export const alertBox = (page: Page) => page.locator('[role="alert"]:not(#__next-route-announcer__)');
