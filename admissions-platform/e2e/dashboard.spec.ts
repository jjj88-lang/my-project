import { expect, test } from "@playwright/test";
import { signIn, signOut, unique } from "./helpers";

// Unique per run, so the suite can be repeated against a server that is already running.
const RUN = Date.now();
const ESSAY = `My first draft ${RUN}`;
const TASK = `Email the counselor about a transcript ${RUN}`;
const REPORT = `Two sessions held (${RUN}).`;

test("student, mentor and parent each see the right things", async ({ page }) => {
  // --- Student: tasks, scores and an essay draft ---
  await signIn(page, "student@trailmark.test");
  await expect(page.getByRole("heading", { name: "Tasks" })).toBeVisible();
  await page.getByText("New task").click();
  await page.getByLabel("Task", { exact: true }).fill(TASK);
  await page.locator("#tasks").getByRole("button", { name: "Add" }).click();
  await expect(page.getByText(TASK)).toBeVisible();
  await page.getByRole("button", { name: `Mark as done: ${TASK}` }).click();
  await expect(page.getByRole("button", { name: `Mark as not done: ${TASK}` })).toBeVisible();

  await page.getByText("New essay").click();
  await page.getByLabel("Title").fill(ESSAY);
  await page.getByLabel("College or application").fill("Common App");
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page).toHaveURL(/\/dashboard\/essays\//);
  const essayUrl = page.url();
  await page.getByLabel(/Paste or write your own words/).fill("The summer I learned to repair bicycles, I also learned to ask better questions.");
  await page.getByRole("button", { name: "Save as new version" }).click();
  await expect(page.getByRole("heading", { name: "Version 1" })).toBeVisible();
  await expect(page.getByText("Private to you and your mentor")).toBeVisible();
  await page.goto("/en/dashboard");
  await signOut(page);

  // --- Parent: sees progress, but not the unshared draft ---
  await signIn(page, "parent@trailmark.test");
  await page.getByRole("link", { name: /Demo Student/ }).click();
  await expect(page.getByRole("heading", { name: "Demo Student" })).toBeVisible();
  await expect(page.getByText(ESSAY)).toBeVisible();
  await expect(page.getByRole("link", { name: new RegExp(ESSAY) })).toHaveCount(0);
  await expect(page.getByText("hasn't shared this draft").first()).toBeVisible();
  const blocked = await page.goto(essayUrl);
  expect(blocked?.status()).toBe(404);
  // Parents cannot add tasks or write session summaries.
  await page.goto("/en/dashboard");
  await page.getByRole("link", { name: /Demo Student/ }).click();
  await expect(page.getByText("New task")).toHaveCount(0);
  await expect(page.getByText("Add a session summary")).toHaveCount(0);
  await signOut(page);

  // --- Mentor: reads the draft, comments, cannot edit it ---
  await signIn(page, "justin@trailmark.test");
  await page.getByRole("link", { name: /Demo Student/ }).click();
  await page.getByRole("link", { name: new RegExp(ESSAY) }).click();
  await expect(page.getByText("The summer I learned to repair bicycles")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save as new version" })).toHaveCount(0);
  await page.getByText("Add feedback").click();
  await page.getByLabel(/Say what is working/).fill("What was the first question you asked differently?");
  await page.getByRole("button", { name: "Post feedback" }).click();
  await expect(page.getByText("What was the first question you asked differently?")).toBeVisible();
  await page.goto("/en/dashboard");
  await page.getByRole("link", { name: /Demo Student/ }).click();
  await page.getByText("Write a progress report").click();
  await page.getByLabel("Period (e.g. November 2026)").fill("December 2026");
  await page.getByLabel("Report", { exact: true }).fill(`${REPORT} Practice test reviewed. Essay brainstorming started.`);
  await page.locator("#reports").getByRole("button", { name: "Add" }).click();
  await expect(page.getByText(REPORT)).toBeVisible();
  await page.goto("/en/dashboard");
  await signOut(page);

  // --- Student shares the essay; parent can now read it ---
  await signIn(page, "student@trailmark.test");
  await page.goto(essayUrl);
  await expect(page.getByText("What was the first question you asked differently?")).toBeVisible();
  await page.getByRole("button", { name: "Share with my parents" }).click();
  await expect(page.getByText("Shared with parents")).toBeVisible();
  await page.goto("/en/dashboard");
  await signOut(page);

  await signIn(page, "parent@trailmark.test");
  const allowed = await page.goto(essayUrl);
  expect(allowed?.status()).toBe(200);
  await expect(page.getByText("The summer I learned to repair bicycles")).toBeVisible();
  await page.goto("/en/dashboard");
  await page.getByRole("link", { name: /Demo Student/ }).click();
  await expect(page.getByText(REPORT)).toBeVisible();
});

test("one family cannot open another family's records", async ({ page, request }) => {
  // Find the demo student's id as their own parent.
  await signIn(page, "parent@trailmark.test");
  const link = await page.getByRole("link", { name: /Demo Student/ }).getAttribute("href");
  expect(link).toMatch(/\/dashboard\/students\//);
  await signOut(page);

  // A brand-new, unrelated parent tries the same URL.
  await page.goto("/en/signup");
  await page.getByRole("button", { name: "A parent or guardian" }).click();
  await page.getByLabel("Full name").fill("Unrelated Parent");
  await page.getByLabel("Email address").fill(unique("stranger"));
  await page.getByLabel("Password", { exact: true }).fill("a-long-enough-password");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
  expect((await page.goto(link as string))?.status()).toBe(404);
  expect((await page.goto("/en/dashboard/admin"))?.status()).toBe(404);
  expect((await page.goto("/en/dashboard/availability"))?.status()).toBe(404);

  // And nobody signed out can download an export.
  expect((await request.get("/api/account/export")).status()).toBe(401);
});

test("a mentor manages availability and an admin sees the audit trail", async ({ page }) => {
  await signIn(page, "taiyo@trailmark.test");
  await page.goto("/en/dashboard/availability");
  await expect(page.getByRole("heading", { name: "Weekly availability" })).toBeVisible();
  const before = await page.locator("#availability li").count();
  await page.getByLabel("Day", { exact: true }).selectOption("5");
  await page.getByLabel("From", { exact: true }).fill("16:00");
  await page.getByLabel("Until", { exact: true }).fill("18:00");
  await page.getByRole("button", { name: "Add block" }).click();
  await expect(page.locator("#availability li")).toHaveCount(before + 1);
  await page.getByRole("button", { name: "Remove: Friday 16:00" }).click();
  await expect(page.locator("#availability li")).toHaveCount(before);
  // Mentors who are not admins cannot open the admin page.
  expect((await page.goto("/en/dashboard/admin"))?.status()).toBe(404);
  await page.goto("/en/dashboard");
  await signOut(page);

  await signIn(page, "justin@trailmark.test");
  await page.goto("/en/dashboard/admin");
  await expect(page.getByRole("heading", { name: "Audit log" })).toBeVisible();
  await expect(page.getByText("authz.denied").first()).toBeVisible();
});

test("every dashboard page has exactly one main heading", async ({ page }) => {
  await signIn(page, "justin@trailmark.test");
  for (const path of ["/en/dashboard", "/en/dashboard/availability", "/en/dashboard/admin", "/en/dashboard/account"]) {
    await page.goto(path);
    await expect(page.locator("h1"), path).toHaveCount(1);
  }
});
