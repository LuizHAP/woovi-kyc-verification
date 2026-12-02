import { onlyDigits } from "@/lib/digits";

export function maskCpf(cpf: string): string {
  const d = onlyDigits(cpf);
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
}

export function maskDocumentNumber(value: string): string {
  const visible = value.length > 4 ? 4 : 1;
  return "*".repeat(value.length - visible) + value.slice(-visible);
}
