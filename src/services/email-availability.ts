import { delay } from "./abort";

export interface EmailAvailability {
  available: boolean;
}

const TAKEN_EMAILS = new Set(["taken@example.com"]);
const TAKEN_DOMAIN = "@registered.example";
const FAILING_DOMAIN = "@error.example";

export async function checkEmailAvailability(
  email: string,
  { signal, delayMs = 400 }: { signal?: AbortSignal; delayMs?: number } = {},
): Promise<EmailAvailability> {
  await delay(delayMs, signal);
  const normalized = email.trim().toLowerCase();
  if (normalized.endsWith(FAILING_DOMAIN)) throw new Error("EMAIL_CHECK_FAILED");
  return { available: !(TAKEN_EMAILS.has(normalized) || normalized.endsWith(TAKEN_DOMAIN)) };
}
