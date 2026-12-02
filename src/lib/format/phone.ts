import { AsYouType, isSupportedCountry, type CountryCode } from "libphonenumber-js/max";
import { onlyDigits } from "@/lib/digits";

export function formatPhoneInput(country: string, value: string): string {
  const digits = onlyDigits(value);
  if (!digits) return "";
  if (!isSupportedCountry(country)) return digits;
  return new AsYouType(country as CountryCode).input(digits);
}
