import { expect, test } from "@playwright/test";
import { fillAddress, fillPersonal, next, stepHeading } from "./helpers";

test("restores typed text after a reload but not the files", async ({ page }) => {
  await page.goto("/");
  await fillPersonal(page);
  await next(page);
  await fillAddress(page);
  await page.waitForTimeout(500);
  await page.reload();

  await expect(page.getByText("Draft restored")).toBeVisible();
  await stepHeading(page, "Address");
  await expect(page.getByRole("textbox", { name: "City" })).toHaveValue("São Paulo");
  await expect(page.getByText("bill.pdf")).toHaveCount(0);
  const stored = await page.evaluate(() => localStorage.getItem("kyc-draft") ?? "");
  expect(stored).not.toContain("bill.pdf");

  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("textbox", { name: "Full name" })).toHaveValue("Maria Silva");
});

test("start over deletes everything after confirming", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("textbox", { name: "Full name" }).fill("Maria Silva");
  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("textbox", { name: "Full name" })).toHaveValue("Maria Silva");

  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Delete and start over" }).click();
  await expect(page.getByRole("textbox", { name: "Full name" })).toHaveValue("");
  await page.reload();
  await expect(page.getByText("Draft restored")).toHaveCount(0);
});
