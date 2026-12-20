import { expect, test } from "@playwright/test";

// The three homepage design studies (src/app/directions) wait for a founder to pick one.
// While they exist they must stay honest: unlisted, labelled as previews, with the independence
// line, the photo credits and a working booking link, and nothing on the live site may link to them.

const studies = ["cinematic", "editorial", "bold"] as const;

for (const slug of studies) {
  test(`design study "${slug}" renders, stays out of search and keeps the disclaimers`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));

    const res = await page.goto(`/directions/${slug}`);
    expect(res?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

    await expect(page.getByRole("heading", { level: 1 })).toContainText(/We just went\s*through it\./);
    await expect(page.getByText(/is an independent business/).first()).toBeVisible();
    await expect(page.getByText("Design preview. Not the live site.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Book your free first session" }).first()).toHaveAttribute("href", "/en/book");
    await expect(page.getByRole("link", { name: "Photo credits" })).toHaveAttribute("href", "/en/photo-credits");

    // Facts come from the same data as the live site: no score, place or college is retyped here.
    const main = page.getByRole("main");
    for (const fact of ["Topeka, Kansas", "New York City", "Jakarta, Indonesia", "1600", "36", "Not client outcomes"]) {
      await expect(main.getByText(fact).first()).toBeAttached();
    }

    // Nothing may push the page sideways, at desktop or phone width.
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });
}

test("the live homepage does not link to the design studies", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator('a[href^="/directions"]')).toHaveCount(0);
  const sitemap = await page.request.get("/sitemap.xml");
  expect(await sitemap.text()).not.toContain("/directions");
});
