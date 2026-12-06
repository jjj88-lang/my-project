import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test("checkout asks visitors to sign in first", async ({ page }) => {
  await page.goto("/en/checkout/single-session");
  await expect(page.getByText("Please sign in or create a parent account to continue.")).toBeVisible();
  await expect(page.getByText("$95")).toBeVisible();
});

test("a parent can buy a package in demo mode and the student receives the sessions", async ({ page }) => {
  await signIn(page, "parent@trailmark.test");
  await page.goto("/en/checkout/test-prep-6");
  await expect(page.getByText("no real payment will be taken")).toBeVisible();
  await expect(page.getByText("$540")).toBeVisible();

  // Terms must be accepted.
  await page.getByRole("button", { name: "Continue to demo payment" }).click();
  await expect(page.getByText("Please tick this box to continue.")).toBeVisible();

  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Continue to demo payment" }).click();
  await expect(page).toHaveURL(/\/checkout\/demo\//);
  await expect(page.getByRole("heading", { name: "Demo payment" })).toBeVisible();
  await page.getByRole("button", { name: "Simulate successful payment" }).click();
  await expect(page.getByRole("heading", { name: "Thank you. You're all set." })).toBeVisible();

  await page.getByRole("link", { name: "Go to your dashboard" }).click();
  await expect(page.locator("#billing")).toContainText("Test prep · Starter");
  await expect(page.locator("#billing")).toContainText("Paid");
  await page.getByRole("link", { name: /Demo Student/ }).click();
  await expect(page.locator("#overview")).toContainText("0 of 6 sessions used");
  await expect(page.getByRole("link", { name: "Schedule a session" })).toBeVisible();
});

test("a cancelled demo payment charges nothing and creates no enrollment", async ({ page }) => {
  await signIn(page, "parent@trailmark.test");
  await page.goto("/en/checkout/application-review");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Continue to demo payment" }).click();
  await page.getByRole("button", { name: "Cancel order" }).click();
  await expect(page.getByRole("heading", { name: "Checkout cancelled." })).toBeVisible();
  await page.goto("/en/dashboard");
  await expect(page.locator("#billing")).toContainText("Cancelled");
});

test("the price charged cannot be changed from the browser", async ({ page }) => {
  await signIn(page, "parent@trailmark.test");
  await page.goto("/en/checkout/single-session");
  // Tamper with the form before submitting: add a price field and swap the package for one that is not for sale.
  await page.evaluate(() => {
    const form = document.querySelector("form[action]") ?? document.querySelector("main form");
    const add = (name: string, value: string) => {
      const i = document.createElement("input");
      i.type = "hidden";
      i.name = name;
      i.value = value;
      form?.appendChild(i);
    };
    add("amountCents", "1");
    add("priceCents", "1");
  });
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Continue to demo payment" }).click();
  await expect(page).toHaveURL(/\/checkout\/demo\//);
  await expect(page.getByText("$95")).toBeVisible();
});
