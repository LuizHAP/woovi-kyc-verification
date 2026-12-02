import { expect, test } from "@playwright/test";
import { fillAddress, fillIdentity, fillPersonal, next, stepHeading } from "./helpers";

async function reachSelfie(page: import("@playwright/test").Page) {
  await page.goto("/");
  await fillPersonal(page);
  await next(page);
  await fillAddress(page);
  await next(page);
  await fillIdentity(page);
  await next(page);
  await stepHeading(page, "Selfie");
}

test("captures a selfie from the camera", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "fake camera is Chromium only");
  await reachSelfie(page);
  await page.getByRole("button", { name: "Enable camera" }).click();
  await expect(page.getByLabel("Live camera preview")).toBeVisible();
  await page.getByRole("button", { name: "Capture" }).click();
  await page.getByRole("button", { name: "Use this photo" }).click();
  await expect(page.getByRole("img", { name: "Your selfie" })).toBeVisible();
});

test("falls back to uploading when the camera is blocked", async ({ page, context }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "permission control is Chromium only");
  await context.clearPermissions();
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("denied", "NotAllowedError"));
  });
  await reachSelfie(page);
  await page.getByRole("button", { name: "Enable camera" }).click();
  await expect(page.getByText("Camera access is blocked")).toBeVisible();
  await expect(page.locator("input#selfie-upload")).toBeAttached();
});
