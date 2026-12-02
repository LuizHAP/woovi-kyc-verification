import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { fakeFaceTracker, fakeFile, fillAddress, fillIdentity, fillPersonal, next, stepHeading } from "./helpers";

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

test("takes the selfie once a live person completes the challenges", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "fake camera is Chromium only");
  await fakeFaceTracker(page, "cooperative");
  await reachSelfie(page);
  await page.getByRole("button", { name: "Enable camera" }).click();
  await expect(page.getByLabel("Live camera preview")).toBeVisible();
  await expect(page.getByText("Get ready").first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("Challenge 1 of 3", { exact: false })).toBeAttached({ timeout: 10_000 });

  const scan = await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(scan.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("liveness-challenge.png") });

  await page.getByRole("button", { name: "Use this photo" }).click({ timeout: 30_000 });
  await expect(page.getByRole("img", { name: "Your selfie" })).toBeVisible();
  await expect(page.getByText("Selfie ready")).toBeVisible();
});

test("does not take a selfie from a still photo", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "fake camera is Chromium only");
  await fakeFaceTracker(page, "still");
  await reachSelfie(page);
  await page.getByRole("button", { name: "Enable camera" }).click();
  await expect(page.getByText(/^Time ran out on: /).first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("button", { name: "Use this photo" })).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("liveness-still-photo.png") });

  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Get ready").first()).toBeVisible();
});

test("offers an upload when the live check cannot load", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "fake camera is Chromium only");
  await fakeFaceTracker(page, "offline");
  await reachSelfie(page);
  await page.getByRole("button", { name: "Enable camera" }).click();
  await expect(page.getByText("Live check unavailable")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByLabel("Live camera preview")).toHaveCount(0);
  await page.locator("input#selfie-upload").setInputFiles(fakeFile("jpeg", "selfie.jpg"));
  await expect(page.getByText("Selfie ready")).toBeVisible();
  await next(page);
  await stepHeading(page, "Review and submit");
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
