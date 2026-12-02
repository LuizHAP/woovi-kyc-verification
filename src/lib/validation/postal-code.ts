import { onlyDigits } from "@/lib/digits";

const INTERNATIONAL_POSTAL_CODE = /^[A-Za-z0-9][A-Za-z0-9 -]{1,8}[A-Za-z0-9]$/;

export function isValidCep(value: string): boolean {
  return /^\d{5}-?\d{3}$/.test(value.trim()) && onlyDigits(value).length === 8;
}

export function isValidPostalCode(country: string, value: string): boolean {
  if (country === "BR") return isValidCep(value);
  return INTERNATIONAL_POSTAL_CODE.test(value.trim());
}
