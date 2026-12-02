import { getCountries as getRegionCodes } from "libphonenumber-js/max";

export interface Country {
  code: string;
  name: string;
}

const PINNED = "BR";
const cache = new Map<string, Country[]>();

export function getCountries(locale: string): Country[] {
  const cached = cache.get(locale);
  if (cached) return cached;
  const names = new Intl.DisplayNames([locale], { type: "region", fallback: "code" });
  const all = getRegionCodes()
    .map((code) => ({ code, name: names.of(code) ?? code }))
    .filter((country) => country.name !== country.code);
  const pinned = all.filter((c) => c.code === PINNED);
  const rest = all.filter((c) => c.code !== PINNED).sort((a, b) => a.name.localeCompare(b.name, locale));
  const result = [...pinned, ...rest];
  cache.set(locale, result);
  return result;
}

export function normalizeSearch(value: string): string {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

export function filterCountries(countries: Country[], query: string): Country[] {
  const needle = normalizeSearch(query);
  if (!needle) return countries;
  return countries.filter((c) => c.code.toLowerCase() === needle || normalizeSearch(c.name).includes(needle));
}

export function getCountryName(code: string, locale: string): string {
  return getCountries(locale).find((c) => c.code === code)?.name ?? code;
}
