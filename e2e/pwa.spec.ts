import { expect, test } from "@playwright/test";
import { stepHeading } from "./helpers";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "service worker offline emulation is Chromium only");
});

test("publishes an installable manifest with reachable icons", async ({ page, request }) => {
  await page.goto("/");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  expect(href).toBeTruthy();

  const manifest = await (await request.get(href!)).json();
  expect(manifest).toMatchObject({ name: "KYC Verify", start_url: "/", display: "standalone" });
  for (const icon of manifest.icons as { src: string }[]) {
    const response = await request.get(icon.src);
    expect(response.status(), icon.src).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  }
  expect((await request.get("/apple-icon.png")).status()).toBe(200);
});

test("reopens the flow offline with the draft after one visit", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) => navigator.serviceWorker.addEventListener("controllerchange", resolve, { once: true }));
    }
  });
  await page.getByRole("textbox", { name: "Full name" }).fill("Maria Offline");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("kyc-draft") ?? "")).toContain("Maria Offline");

  await context.setOffline(true);
  try {
    await page.reload();
    await stepHeading(page, "Personal information");
    await expect(page.getByRole("textbox", { name: "Full name" })).toHaveValue("Maria Offline");
  } finally {
    await context.setOffline(false);
  }
});
