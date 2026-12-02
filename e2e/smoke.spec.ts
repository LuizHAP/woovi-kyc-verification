import { expect, test } from "@playwright/test";

test("home renders the verification flow", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Verify your identity" })).toBeVisible();
});
