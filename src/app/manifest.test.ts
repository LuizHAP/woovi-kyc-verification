import { describe, expect, it } from "vitest";
import manifest from "./manifest";

describe("web app manifest", () => {
  const result = manifest();

  it("describes an installable standalone app that starts at the flow", () => {
    expect(result).toMatchObject({
      name: "KYC Verify",
      short_name: "KYC Verify",
      start_url: "/",
      scope: "/",
      display: "standalone",
      lang: "en",
    });
    expect(result.description).toMatch(/identity/i);
  });

  it("uses the design token colors", () => {
    expect(result.theme_color).toBe("#0b7d71");
    expect(result.background_color).toBe("#f6f8f8");
  });

  it("lists 192 and 512 px PNG icons, one of them maskable", () => {
    const icons = result.icons ?? [];
    expect(icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }),
        expect.objectContaining({ src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }),
        expect.objectContaining({ sizes: "512x512", purpose: "maskable" }),
      ]),
    );
  });
});
