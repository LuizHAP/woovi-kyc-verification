import { z } from "zod";
import type { KycData, PendingData } from "./kyc";
import { DOCUMENT_TYPES } from "./validation/identity";

export const DRAFT_KEY = "kyc-draft";
export const DRAFT_VERSION = 1;
export const DRAFT_DEBOUNCE_MS = 300;

const text = z.string().max(500);

const draftSchema = z.object({
  version: z.literal(DRAFT_VERSION),
  updatedAt: z.string(),
  currentStep: z.number().int().min(0).max(4),
  completedSteps: z.array(z.number().int().min(0).max(4)).max(5),
  data: z.object({
    personal: z.object({ fullName: text, email: text, phoneCountry: text, phoneNumber: text, birthDate: text, country: text }).partial().optional(),
    address: z.object({ street: text, city: text, state: text, postalCode: text }).partial().optional(),
    identity: z.object({ documentType: z.union([z.enum(DOCUMENT_TYPES), z.literal("")]), cpf: text, documentNumber: text }).partial().optional(),
  }),
});

export type DraftRecord = z.infer<typeof draftSchema>;
export type DraftSnapshot = Pick<DraftRecord, "currentStep" | "completedSteps" | "data">;

interface DraftSource {
  currentStep: number;
  completedSteps: readonly number[];
  data: KycData;
  pending: PendingData;
}

const MEANINGFUL = {
  personal: ["fullName", "email", "phoneNumber", "birthDate", "country"],
  address: ["street", "city", "state", "postalCode"],
  identity: ["documentType", "cpf", "documentNumber"],
} as const;

function meaningful<T extends Record<string, unknown>>(values: T, keys: readonly string[]): T | undefined {
  return keys.some((key) => typeof values[key] === "string" && values[key] !== "") ? values : undefined;
}

export function toDraft({ currentStep, completedSteps, data, pending }: DraftSource, now = new Date()): DraftRecord | null {
  const address = data.address && { street: data.address.street, city: data.address.city, state: data.address.state, postalCode: data.address.postalCode };
  const identity = data.identity && { documentType: data.identity.documentType, cpf: data.identity.cpf, documentNumber: data.identity.documentNumber };
  const text: DraftRecord["data"] = {};
  const personalText = meaningful({ ...data.personal, ...pending.personal }, MEANINGFUL.personal);
  const addressText = meaningful({ ...address, ...pending.address }, MEANINGFUL.address);
  const identityText = meaningful({ ...identity, ...pending.identity }, MEANINGFUL.identity);
  if (personalText) text.personal = personalText;
  if (addressText) text.address = addressText;
  if (identityText) text.identity = identityText;

  if (!personalText && !addressText && !identityText && completedSteps.length === 0) return null;
  return { version: DRAFT_VERSION, updatedAt: now.toISOString(), currentStep, completedSteps: [...completedSteps], data: text };
}

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    storage()?.removeItem(DRAFT_KEY);
  } catch {
    // Storage can be blocked; the flow keeps working in memory.
  }
}

export function readDraft(): DraftRecord | null {
  let raw: string | null = null;
  try {
    raw = storage()?.getItem(DRAFT_KEY) ?? null;
  } catch {
    return null;
  }
  if (raw === null) return null;
  try {
    const parsed = draftSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
  } catch {
    // Corrupt JSON is treated like an invalid draft below.
  }
  clearDraft();
  return null;
}

export function writeDraft(draft: DraftRecord | null) {
  if (!draft) {
    clearDraft();
    return;
  }
  try {
    storage()?.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Quota or privacy mode; the flow keeps working in memory.
  }
}
