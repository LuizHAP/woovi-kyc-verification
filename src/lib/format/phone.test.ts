import { describe, expect, it } from "vitest";
import { formatPhoneInput } from "./phone";

describe("formatPhoneInput", () => {
  it("formats a Brazilian mobile as you type", () => {
    expect(formatPhoneInput("BR", "11912345678")).toBe("(11) 91234-5678");
    expect(formatPhoneInput("BR", "119")).toBe("(11) 9");
  });

  it("formats a US number", () => {
    expect(formatPhoneInput("US", "2015550123")).toBe("(201) 555-0123");
  });

  it("keeps only the digits for an unsupported country", () => {
    expect(formatPhoneInput("ZZ", "(12) 3456-7890")).toBe("1234567890");
  });

  it("returns an empty string for empty input", () => {
    expect(formatPhoneInput("BR", "")).toBe("");
  });
});
