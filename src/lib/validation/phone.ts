import { getCountryCallingCode, isSupportedCountry, isValidPhoneNumber, type CountryCode } from "libphonenumber-js/max";
import { onlyDigits } from "@/lib/digits";

const MAX_E164_DIGITS = 15;

export function getCallingCode(country: string): string {
  return isSupportedCountry(country) ? getCountryCallingCode(country) : "";
}

export function isValidPhone(country: string, number: string): boolean {
  if (!isSupportedCountry(country)) return false;
  const digits = onlyDigits(number);
  if (!digits) return false;
  if (getCountryCallingCode(country).length + digits.length > MAX_E164_DIGITS) return false;
  return isValidPhoneNumber(digits, country as CountryCode);
}
