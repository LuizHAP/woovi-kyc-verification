import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

const SIGNATURES = {
  pdf: { mimeType: "application/pdf", bytes: [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37] },
  png: { mimeType: "image/png", bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  jpeg: { mimeType: "image/jpeg", bytes: [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46] },
} as const;

export function fakeFile(kind: keyof typeof SIGNATURES, name: string, size = 2048) {
  const buffer = Buffer.alloc(size);
  Buffer.from(SIGNATURES[kind].bytes).copy(buffer);
  return { name, mimeType: SIGNATURES[kind].mimeType, buffer };
}

export function failOnConsoleErrors(page: Page) {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") problems.push(`${message.type()}: ${message.text()}`);
  });
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  return () => expect(problems, problems.join("\n")).toEqual([]);
}

export async function expectNoSeriousA11yViolations(page: Page) {
  // Entrance animations start at opacity 0; axe would measure contrast mid-fade.
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

export async function stepHeading(page: Page, name: string) {
  await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
}

export async function fillPersonal(page: Page, { fullName = "Maria Silva", email = "maria@example.com" } = {}) {
  await page.getByRole("textbox", { name: "Full name" }).fill(fullName);
  await page.getByRole("textbox", { name: "Email" }).fill(email);
  await page.getByRole("textbox", { name: "Phone" }).fill("11912345678");
  await page.getByLabel(/^Date of birth/).fill("1990-05-10");
  await page.getByRole("combobox", { name: "Country of residence" }).click();
  await page.getByPlaceholder("Search country…").fill("brazil");
  await page.getByRole("option", { name: "Brazil" }).click();
  await expect(page.getByText("Email available")).toBeVisible();
}

export async function fillAddress(page: Page) {
  await page.getByRole("textbox", { name: "Street and number" }).fill("Av. Paulista, 1000");
  await page.getByRole("textbox", { name: "City" }).fill("São Paulo");
  await page.getByRole("combobox", { name: "State / province" }).click();
  await page.getByRole("option", { name: "SP", exact: true }).click();
  await page.getByRole("textbox", { name: "CEP" }).fill("01310100");
  await page.locator("input#address-proof").setInputFiles(fakeFile("pdf", "bill.pdf"));
  await expect(page.getByText("bill.pdf")).toBeVisible();
}

export async function fillIdentity(page: Page) {
  await page.getByRole("radio", { name: "RG (Brazilian ID)" }).click();
  await page.getByRole("textbox", { name: "CPF" }).fill("52998224725");
  await page.getByRole("textbox", { name: "Document number" }).fill("123456789");
  await page.locator("input#identity-front").setInputFiles(fakeFile("png", "front.png"));
  await page.locator("input#identity-back").setInputFiles(fakeFile("png", "back.png"));
  await expect(page.getByText("back.png")).toBeVisible();
}

const VISION_MODULE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/vision_bundle.mjs";
const FAKE_VISION = readFileSync(resolve(__dirname, "fixtures/fake-vision.mjs"), "utf8");

export async function fakeFaceTracker(page: Page, script: "cooperative" | "still" | "offline") {
  await page.route(VISION_MODULE, (route) =>
    script === "offline"
      ? route.abort("internetdisconnected")
      : route.fulfill({
          contentType: "text/javascript",
          headers: { "access-control-allow-origin": "*" },
          body: FAKE_VISION.replaceAll("__SCRIPT__", script),
        }),
  );
}

export async function takeSelfie(page: Page, mode: "camera" | "upload") {
  if (mode === "camera") {
    await fakeFaceTracker(page, "cooperative");
    await page.getByRole("button", { name: "Enable camera" }).click();
    await page.getByRole("button", { name: "Use this photo" }).click({ timeout: 30_000 });
  } else {
    await page.getByRole("button", { name: "Upload a photo" }).click();
    await page.locator("input#selfie-upload").setInputFiles(fakeFile("jpeg", "selfie.jpg"));
  }
  await expect(page.getByText("Selfie ready")).toBeVisible();
}

export async function next(page: Page) {
  await page.getByRole("button", { name: "Continue" }).click();
}
