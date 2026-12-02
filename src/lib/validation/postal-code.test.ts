import { describe, expect, it } from "vitest";
import { isValidPostalCode } from "./postal-code";

describe("isValidPostalCode", () => {
  it.each([
    ["BR", "01310100", true],
    ["BR", "01310-100", true],
    ["BR", "0131", false],
    ["BR", "013101000", false],
    ["US", "94105", true],
    ["US", "94105-1234", true],
    ["GB", "SW1A 1AA", true],
    ["US", "1", false],
    ["US", "12345678901", false],
    ["US", "-1234", false],
  ])("%s %s → %s", (country, value, expected) => {
    expect(isValidPostalCode(country, value)).toBe(expected);
  });
});
