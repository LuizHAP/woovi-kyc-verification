import { expect, test, type Locator, type Page } from "@playwright/test";
import { fakeFile } from "./helpers";

async function tabTo(page: Page, target: Locator, maxPresses = 12) {
  for (let i = 0; i < maxPresses; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  await expect(target).toBeFocused();
}

test("fills the first two steps with the keyboard only", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "keyboard path runs on desktop");
  await page.goto("/");

  const fullName = page.getByRole("textbox", { name: "Full name" });
  await fullName.focus();
  await page.keyboard.type("Maria Silva");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("textbox", { name: "Email" })).toBeFocused();
  await page.keyboard.type("maria@example.com");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("combobox", { name: "Country code" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.type("11912345678");
  await page.keyboard.press("Tab");
  await expect(page.getByLabel(/^Date of birth/)).toBeFocused();
  await page.getByLabel(/^Date of birth/).fill("1990-05-10");
  await tabTo(page, page.getByRole("combobox", { name: "Country of residence" }));
  await page.keyboard.press("Enter");
  await page.keyboard.type("brazil");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("combobox", { name: "Country of residence" })).toHaveText(/Brazil/);
  await expect(page.getByText("Email available")).toBeVisible();

  const focusRing = await page.getByRole("combobox", { name: "Country of residence" }).evaluate((el) => getComputedStyle(el).boxShadow);
  expect(focusRing).not.toBe("none");

  await tabTo(page, page.getByRole("button", { name: "Continue" }));
  await page.keyboard.press("Enter");

  await expect(page.getByRole("heading", { level: 2, name: "Address" })).toBeFocused();
  await page.getByRole("textbox", { name: "Street and number" }).focus();
  await page.keyboard.type("Av. Paulista, 1000");
  await page.keyboard.press("Tab");
  await page.keyboard.type("São Paulo");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("combobox", { name: "State / province" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeVisible();
  await expect(page.getByRole("option", { name: "AC", exact: true })).toBeFocused();
  await page.keyboard.type("SP");
  await expect(page.getByRole("option", { name: "SP", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("combobox", { name: "State / province" })).toHaveText("SP");
  await page.keyboard.press("Tab");
  await page.keyboard.type("01310100");
  await page.keyboard.press("Tab");

  const dropzone = page.getByRole("button", { name: /^Proof of address/ });
  await expect(dropzone).toBeFocused();
  const chooser = page.waitForEvent("filechooser");
  await page.keyboard.press("Enter");
  await (await chooser).setFiles(fakeFile("pdf", "bill.pdf"));
  await expect(page.getByText("bill.pdf")).toBeVisible();
});
