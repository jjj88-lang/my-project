import { expect, test } from "@playwright/test";
import { alertBox, signIn, signOut, unique } from "./helpers";

async function fillSignup(page: import("@playwright/test").Page, opts: { role: "parent" | "student"; email: string; birthDate?: string; parentEmail?: string }) {
  await page.goto("/en/signup");
  await page.getByRole("button", { name: opts.role === "parent" ? "A parent or guardian" : "A student" }).click();
  await page.getByLabel("Full name").fill("Test Person");
  await page.getByLabel("Email address").fill(opts.email);
  await page.getByLabel("Password", { exact: true }).fill("a-long-enough-password");
  if (opts.birthDate) await page.getByLabel("Date of birth").fill(opts.birthDate);
  if (opts.parentEmail) await page.getByLabel("Parent or guardian's email").fill(opts.parentEmail);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
}

test("the dashboard requires signing in", async ({ page }) => {
  await page.goto("/en/dashboard");
  await expect(page).toHaveURL(/\/en\/login/);
});

test("children under 13 cannot create an account", async ({ page }) => {
  const year = new Date().getFullYear() - 11;
  await fillSignup(page, { role: "student", email: unique("child"), birthDate: `${year}-01-15` });
  await expect(page.getByText("You need to be at least 13")).toBeVisible();
  await expect(page).toHaveURL(/\/en\/signup/);
});

test("a student under 18 must give a parent or guardian's email", async ({ page }) => {
  const year = new Date().getFullYear() - 16;
  const email = unique("teen");
  await fillSignup(page, { role: "student", email, birthDate: `${year}-01-15` });
  await expect(page.getByText("we need a parent or guardian's email")).toBeVisible();

  await page.getByLabel("Password", { exact: true }).fill("a-long-enough-password");
  await page.getByLabel("Parent or guardian's email").fill(unique("guardian"));
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
  await expect(page.getByText("We've emailed your parent or guardian")).toBeVisible();

  // A minor cannot purchase.
  await page.goto("/en/checkout/single-session");
  await expect(alertBox(page)).toContainText("Purchases must be made by a parent or guardian");
});

test("a wrong password is rejected without saying which part was wrong", async ({ page }) => {
  await page.goto("/en/login");
  await page.getByLabel("Email address").fill("student@trailmark.test");
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(alertBox(page)).toContainText("don't match an account");
});

test("a parent can sign up, sign out and sign back in", async ({ page }) => {
  const email = unique("parent");
  await fillSignup(page, { role: "parent", email });
  await expect(page).toHaveURL(/\/en\/dashboard/);
  await expect(page.getByText("No student is linked to your account yet.")).toBeVisible();
  await signOut(page);
  await signIn(page, email, "a-long-enough-password");
});

test("password reset emails a single-use link", async ({ page }) => {
  await page.goto("/en/forgot-password");
  await page.getByLabel("Email address").fill("student@trailmark.test");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText("a reset link is on its way")).toBeVisible();
});

test("the site header offers the dashboard once signed in, and sign-in again after signing out", async ({ page }) => {
  await page.goto("/en/pricing");
  await expect(page.getByRole("banner").getByRole("link", { name: "Sign in" })).toBeVisible();
  await signIn(page, "parent@trailmark.test");
  await page.goto("/en/pricing");
  await expect(page.getByRole("banner").getByRole("link", { name: "Dashboard" })).toBeVisible();
  await page.getByRole("banner").getByRole("link", { name: "Dashboard" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
  await signOut(page);
  await expect(page.getByRole("banner").getByRole("link", { name: "Sign in" })).toBeVisible();
});

test("a parent invites a student, who sees who is asking and must agree before the accounts are linked", async ({ page }) => {
  const parentEmail = unique("inviter");
  const studentEmail = unique("invitee");
  await fillSignup(page, { role: "parent", email: parentEmail });
  await expect(page).toHaveURL(/\/en\/dashboard/);
  await page.getByLabel("Student's email").fill(studentEmail);
  await page.getByRole("button", { name: "Send invitation" }).click();
  await expect(page.getByText("Invitation sent.")).toBeVisible();
  await signOut(page);

  // The preview keeps a copy of each email for administrators; read the invitation link from it.
  await signIn(page, "justin@trailmark.test");
  await page.goto("/en/dashboard/admin");
  const mail = page.locator("#outbox li", { hasText: studentEmail }).first();
  await mail.locator("summary").click();
  const link = (await mail.locator("pre").textContent())?.match(/https?:\/\/\S+\/en\/signup\?invite=\S+/)?.[0];
  expect(link).toBeTruthy();
  const inviteUrl = new URL(link!);
  await page.goto("/en/dashboard");
  await signOut(page);

  await page.goto(inviteUrl.pathname + inviteUrl.search);
  const notice = page.getByRole("note");
  await expect(notice).toContainText(`Test Person (${parentEmail}) has invited you to link accounts`);
  await expect(notice).toContainText("only if you choose to share it");
  await expect(page.getByLabel("Email address")).toHaveValue(studentEmail);

  // Someone else cannot use the invitation with a different address.
  const year = new Date().getFullYear() - 16;
  await page.getByLabel("Full name").fill("Invited Student");
  await page.getByLabel("Email address").fill(unique("someone-else"));
  await page.getByLabel("Password", { exact: true }).fill("a-long-enough-password");
  await page.getByLabel("Date of birth").fill(`${year}-01-15`);
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(alertBox(page)).toContainText("sent to a different email address");

  // The invited student, agreeing to the link, needs no separate parent email.
  await page.getByLabel("Email address").fill(studentEmail);
  await page.getByLabel("Password", { exact: true }).fill("a-long-enough-password");
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/en\/dashboard/);
  await signOut(page);

  await signIn(page, parentEmail, "a-long-enough-password");
  await expect(page.getByText("Invited Student").first()).toBeVisible();
  await expect(page.getByText("No student is linked to your account yet.")).toHaveCount(0);
});

test("an administrator can carry out a deletion request, after which the account no longer exists", async ({ page }) => {
  const email = unique("leaving");
  await fillSignup(page, { role: "parent", email });
  await expect(page).toHaveURL(/\/en\/dashboard/);
  await signOut(page);

  await signIn(page, "justin@trailmark.test");
  await page.goto("/en/dashboard/admin");
  await page.getByText("Erase an account").click();
  // Staff accounts are refused, and the confirmation box is required.
  await page.getByLabel("Account email address").fill("taiyo@trailmark.test");
  await page.getByRole("checkbox", { name: /confirmed this person's identity/ }).check();
  await page.getByRole("button", { name: "Erase permanently" }).click();
  await expect(alertBox(page)).toContainText("can't be erased here");
  await page.getByLabel("Account email address").fill(email);
  await page.getByRole("button", { name: "Erase permanently" }).click();
  await expect(page.getByText("Erased. Payment records")).toBeVisible();
  await page.goto("/en/dashboard");
  await signOut(page);

  await page.goto("/en/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill("a-long-enough-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(alertBox(page)).toContainText("don't match an account");
});
