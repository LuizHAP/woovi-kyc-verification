import { afterEach, describe, expect, it, vi } from "vitest";
import { filterCountries, getCountries, getCountryName } from "./countries";

afterEach(() => vi.restoreAllMocks());

describe("getCountries", () => {
  it("puts Brazil first", () => {
    expect(getCountries("en")[0]).toEqual({ code: "BR", name: "Brazil" });
  });

  it("localizes names", () => {
    expect(getCountries("pt-BR").find((c) => c.code === "US")?.name).toBe("Estados Unidos");
  });

  it("leaves out regions the runtime cannot name", () => {
    vi.spyOn(Intl, "DisplayNames").mockImplementation(function () {
      return { of: (code: string) => (code === "US" ? undefined : `Region ${code}`) } as unknown as Intl.DisplayNames;
    });
    const countries = getCountries("fr");
    expect(countries.some((c) => c.code === "US")).toBe(false);
    expect(countries).toContainEqual({ code: "CA", name: "Region CA" });
  });

  it("sorts the rest alphabetically", () => {
    const names = getCountries("en").slice(1).map((c) => c.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en")));
  });
});

describe("filterCountries", () => {
  it("matches ignoring accents and case", () => {
    const result = filterCountries(getCountries("en"), "sao tome");
    expect(result.map((c) => c.code)).toContain("ST");
  });

  it("matches the ISO code", () => {
    expect(filterCountries(getCountries("en"), "br").map((c) => c.code)).toContain("BR");
  });

  it("returns everything for an empty query", () => {
    const all = getCountries("en");
    expect(filterCountries(all, "  ")).toHaveLength(all.length);
  });
});

describe("getCountryName", () => {
  it("returns the localized name", () => {
    expect(getCountryName("BR", "pt-BR")).toBe("Brasil");
  });

  it("falls back to the code for an unknown country", () => {
    expect(getCountryName("ZZ", "en")).toBe("ZZ");
  });
});
