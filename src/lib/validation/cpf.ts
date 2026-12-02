import { onlyDigits } from "@/lib/digits";

function checkDigit(digits: number[], startWeight: number): number {
  const sum = digits.reduce((acc, digit, index) => acc + digit * (startWeight - index), 0);
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

export function isValidCpf(value: string): boolean {
  const cleaned = onlyDigits(value);
  if (cleaned.length !== 11 || /^(\d)\1{10}$/.test(cleaned)) return false;
  const digits = [...cleaned].map(Number);
  const first = checkDigit(digits.slice(0, 9), 10);
  const second = checkDigit(digits.slice(0, 10), 11);
  return digits[9] === first && digits[10] === second;
}
