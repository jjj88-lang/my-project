import { expect, test } from "@playwright/test";

test("a missing college page is a clean 404 and its language links work", async ({ page }) => {
  const failed: string[] = [];
  page.on("requestfailed", (r) => failed.push(`${r.url()} ${r.failure()?.errorText}`));
  // The 404 for the page itself is expected; any other console error is not.
  page.on("console", (m) => m.type() === "error" && !/status of 404/.test(m.text()) && failed.push(m.text()));

  const res = await page.goto("/en/colleges/no-such-college");
  expect(res?.status()).toBe(404);
  await page.waitForLoadState("networkidle");
  // A router link here used to prefetch the other languages and redirect to itself until the browser gave up.
  expect(failed).toEqual([]);

  await page.getByRole("navigation", { name: "Language" }).first().getByRole("link", { name: "한국어" }).click();
  await expect(page).toHaveURL(/\/ko\/colleges\/no-such-college$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
});

test("switching language keeps the visitor on the same page and remembers the choice", async ({ page, context }) => {
  await page.goto("/en/pricing");
  await page.getByRole("navigation", { name: "Language" }).first().getByRole("link", { name: "中文" }).click();
  await expect(page).toHaveURL(/\/zh\/pricing$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hans");
  expect((await context.cookies()).find((c) => c.name === "locale")?.value).toBe("zh");

  // The saved choice wins over the browser's language on the next visit to the bare address.
  await page.goto("/");
  await expect(page).toHaveURL(/\/zh$/);
});
