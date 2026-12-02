import { expect, test } from "@playwright/test";
import { expectNoSeriousA11yViolations, failOnConsoleErrors, fillAddress, fillIdentity, fillPersonal, next, stepHeading, takeSelfie } from "./helpers";

test("completes the whole verification with no accessibility violations or console errors", async ({ page }, testInfo) => {
  const assertCleanConsole = failOnConsoleErrors(page);
  await page.goto("/");

  await stepHeading(page, "Personal information");
  await expectNoSeriousA11yViolations(page);
  await fillPersonal(page);
  await next(page);

  await stepHeading(page, "Address");
  await expect(page.getByRole("heading", { level: 2, name: "Address" })).toBeFocused();
  await expectNoSeriousA11yViolations(page);
  await fillAddress(page);
  await next(page);

  await stepHeading(page, "Identity document");
  await expectNoSeriousA11yViolations(page);
  await fillIdentity(page);
  await next(page);

  await stepHeading(page, "Selfie");
  await expectNoSeriousA11yViolations(page);
  await takeSelfie(page, testInfo.project.name.includes("mobile") ? "upload" : "camera");
  await next(page);

  await stepHeading(page, "Review and submit");
  await expect(page.getByText("***.982.247-**")).toBeVisible();
  await expect(page.getByText("52998224725")).toHaveCount(0);
  await expectNoSeriousA11yViolations(page);

  await page.getByRole("button", { name: "Submit verification" }).click();
  await expect(page.getByText("You must accept the terms to continue")).toBeVisible();
  await page.getByRole("checkbox", { name: /I have read and accept/ }).check();
  await page.getByRole("button", { name: "Submit verification" }).click();
  await expect(page.getByRole("button", { name: "Submitting…" })).toBeDisabled();

  await expect(page.getByRole("heading", { name: "Verification submitted" })).toBeVisible();
  await expect(page.getByText(/^KYC-[A-Z0-9]{8}$/)).toBeVisible();
  await expectNoSeriousA11yViolations(page);
  expect(await page.evaluate(() => localStorage.getItem("kyc-draft"))).toBeNull();

  await page.getByRole("button", { name: "Start a new verification" }).click();
  await stepHeading(page, "Personal information");
  await expect(page.getByRole("textbox", { name: "Full name" })).toHaveValue("");
  assertCleanConsole();
});

test("edits a step from the review and keeps the data when submission fails", async ({ page }, testInfo) => {
  await page.goto("/");
  await fillPersonal(page, { fullName: "Fail Silva" });
  await next(page);
  await fillAddress(page);
  await next(page);
  await fillIdentity(page);
  await next(page);
  await takeSelfie(page, testInfo.project.name.includes("mobile") ? "upload" : "camera");
  await next(page);

  await page.getByRole("button", { name: "Edit Address" }).click();
  await stepHeading(page, "Address");
  await page.getByRole("textbox", { name: "City" }).fill("Campinas");
  await page.getByRole("button", { name: "Save and return to review" }).click();
  await stepHeading(page, "Review and submit");
  await expect(page.getByText("Campinas")).toBeVisible();

  await page.getByRole("checkbox", { name: /I have read and accept/ }).check();
  await page.getByRole("button", { name: "Submit verification" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "couldn't submit your verification" })).toBeVisible();
  await expect(page.getByText("Fail Silva")).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeEnabled();
});

test("blocks moving on with invalid fields", async ({ page }) => {
  await page.goto("/");
  await next(page);
  await expect(page.getByRole("alert").filter({ hasText: "Fix the highlighted fields to continue." })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Full name" })).toBeFocused();
  await page.getByRole("textbox", { name: "Email" }).fill("taken@example.com");
  await expect(page.getByText("This email is already registered")).toBeVisible();
});
