import { describe, expect, it } from "vitest";
import { filterCountries, getCountries } from "./countries";

describe("getCountries", () => {
  it("puts Brazil first", () => {
    expect(getCountries("en")[0]).toEqual({ code: "BR", name: "Brazil" });
  });

  it("localizes names", () => {
    expect(getCountries("pt-BR").find((c) => c.code === "US")?.name).toBe("Estados Unidos");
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
