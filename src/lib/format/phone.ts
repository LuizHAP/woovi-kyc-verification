import { AsYouType, type CountryCode } from "libphonenumber-js/max";
import { onlyDigits } from "@/lib/digits";

export function formatPhoneInput(country: string, value: string): string {
  const digits = onlyDigits(value);
  if (!digits) return "";
  return new AsYouType(country as CountryCode).input(digits);
}
