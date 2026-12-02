import { describe, expect, it } from "vitest";
import { getCallingCode, isValidPhone } from "./phone";

describe("isValidPhone", () => {
  it.each([
    ["BR", "11912345678", true],
    ["BR", "1134567890", true],
    ["BR", "(11) 91234-5678", true],
    ["BR", "00912345678", false],
    ["BR", "119123", false],
    ["BR", "1191234567812345", false],
    ["US", "2015550123", true],
    ["US", "0015550123", false],
    ["BR", "", false],
    ["ZZ", "11912345678", false],
  ] as const)("%s %s → %s", (country, number, expected) => {
    expect(isValidPhone(country, number)).toBe(expected);
  });
});

describe("getCallingCode", () => {
  it("returns the calling code for a country", () => {
    expect(getCallingCode("BR")).toBe("55");
    expect(getCallingCode("US")).toBe("1");
  });

  it("returns an empty string for an unsupported country", () => {
    expect(getCallingCode("ZZ")).toBe("");
  });
});
