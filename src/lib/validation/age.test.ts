import { describe, expect, it } from "vitest";
import { calculateAge, isAdult, isValidBirthDate, latestAdultBirthDate } from "./age";

const today = new Date(2026, 11, 1);

describe("calculateAge", () => {
  it("counts a birthday that falls today", () => {
    expect(calculateAge("2008-12-01", today)).toBe(18);
  });

  it("does not count a birthday that is tomorrow", () => {
    expect(calculateAge("2008-12-02", today)).toBe(17);
  });

  it("returns NaN for an invalid date", () => {
    expect(calculateAge("2008-02-30", today)).toBeNaN();
  });

  it("keeps 29 February in leap years", () => {
    expect(calculateAge("2008-02-29", new Date(2028, 1, 29))).toBe(20);
    expect(calculateAge("1996-02-29", new Date(2000, 1, 29))).toBe(4);
  });

  it("treats 29 February as 1 March in non-leap years", () => {
    expect(calculateAge("2008-02-29", new Date(2026, 1, 28))).toBe(17);
    expect(calculateAge("2008-02-29", new Date(2026, 2, 1))).toBe(18);
  });
});

describe("isAdult", () => {
  it("accepts someone turning 18 today", () => {
    expect(isAdult("2008-12-01", today)).toBe(true);
  });

  it("rejects someone who is 17 years and 364 days old", () => {
    expect(isAdult("2008-12-02", today)).toBe(false);
  });
});

describe("isValidBirthDate", () => {
  it.each([
    ["1990-05-10", true],
    ["1900-01-01", true],
    ["1899-12-31", false],
    ["2027-01-01", false],
    ["2026-02-30", false],
    ["10/05/1990", false],
    ["", false],
  ])("%s → %s", (value, expected) => {
    expect(isValidBirthDate(value, today)).toBe(expected);
  });
});

describe("latestAdultBirthDate", () => {
  it("returns the date exactly 18 years ago", () => {
    expect(latestAdultBirthDate(today)).toBe("2008-12-01");
  });
});
