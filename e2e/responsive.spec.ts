import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { fillAddress, fillIdentity, fillPersonal, next, stepHeading, takeSelfie } from "./helpers";

for (const width of [320, 768, 1024, 1440, 1920]) {
  test(`has no horizontal overflow at ${width}px`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-chromium", "viewport sweep runs once");
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("This field is required").first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await page.screenshot({ path: testInfo.outputPath(`personal-${width}.png`), fullPage: true });
  });
}

test("keeps a slim action bar pinned to the bottom on phones", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-webkit", "phone layout");
  await page.goto("/");
  await fillPersonal(page);
  await next(page);
  await stepHeading(page, "Address");

  const continueButton = page.getByRole("button", { name: "Continue" });
  const backButton = page.getByRole("button", { name: "Back" });
  const bar = continueButton.locator("..");
  await expect(continueButton).toBeInViewport();

  const [continueBox, backBox, barBox] = await Promise.all([continueButton.boundingBox(), backButton.boundingBox(), bar.boundingBox()]);
  expect(Math.abs(continueBox!.y - backBox!.y)).toBeLessThan(2);
  expect(barBox!.height).toBeLessThanOrEqual(80);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(continueButton).toBeInViewport();
  await expect(page.getByRole("button", { name: "Start over" })).not.toBeInViewport();
  await page.screenshot({ path: testInfo.outputPath("address-390.png") });
});

async function expectFits(page: Page, button: Locator) {
  await expect(button).toBeVisible();
  const fits = await button.evaluate((el) => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= document.documentElement.clientWidth);
  expect(fits).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
}

test("fits the longest action labels next to Back at 320px", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-webkit", "phone layout");
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  await fillPersonal(page);
  await next(page);
  await fillAddress(page);
  await next(page);
  await fillIdentity(page);
  await next(page);
  await takeSelfie(page, "upload");
  await next(page);
  await stepHeading(page, "Review and submit");
  await expectFits(page, page.getByRole("button", { name: "Submit verification" }));

  await page.getByRole("button", { name: "Edit Address" }).click();
  await stepHeading(page, "Address");
  await expectFits(page, page.getByRole("button", { name: "Save and return to review" }));
});

test("keeps a focused field clear of the pinned action bar", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "focus scrolling is measured once, at phone width");
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/");
  await fillPersonal(page);
  await next(page);
  await stepHeading(page, "Address");
  await page.evaluate(() => window.scrollTo(0, 0));

  const postalCode = page.getByRole("textbox", { name: "CEP" });
  await postalCode.focus();
  const bar = page.getByRole("button", { name: "Continue" }).locator("..");
  const [fieldBox, barBox] = await Promise.all([postalCode.boundingBox(), bar.boundingBox()]);
  expect(fieldBox!.y + fieldBox!.height).toBeLessThanOrEqual(barBox!.y);
});
