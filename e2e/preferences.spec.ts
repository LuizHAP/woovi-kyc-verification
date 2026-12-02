import { expect, test } from "@playwright/test";

test("follows the system dark scheme and remembers a manual theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("switches to Portuguese, including validation messages, and remembers it", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("This field is required").first()).toBeVisible();
  await page.getByRole("button", { name: "Português" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Verifique sua identidade" })).toBeVisible();
  await expect(page.getByText("Campo obrigatório").first()).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Verifique sua identidade" })).toBeVisible();
});

test("runs no entrance animations when the system asks for reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("textbox", { name: "Full name" }).fill("Maria Silva");
  await page.getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("This field is required").first()).toBeVisible();
  const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
  expect(running).toBe(0);
});
