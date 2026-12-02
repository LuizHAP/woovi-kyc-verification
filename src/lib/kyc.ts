import type { AddressText, AddressValues } from "./validation/address";
import type { IdentityInput, IdentityValues } from "./validation/identity";
import type { PersonalInfo, PersonalInfoInput } from "./validation/personal-info";
import type { SelfieValues } from "./validation/selfie";

export const STEP_KEYS = ["personal", "address", "identity", "selfie", "review"] as const;
export type StepKey = (typeof STEP_KEYS)[number];
export type StepIndex = 0 | 1 | 2 | 3 | 4;
export const LAST_STEP: StepIndex = 4;

export interface KycData {
  personal?: PersonalInfo;
  address?: AddressValues;
  identity?: IdentityValues;
  selfie?: SelfieValues;
}

export interface PendingData {
  personal?: Partial<PersonalInfoInput>;
  address?: Partial<AddressText>;
  identity?: Partial<Pick<IdentityInput, "documentType" | "cpf" | "documentNumber">>;
}

export interface VerificationReceipt {
  referenceNumber: string;
  submittedAt: string;
}

export function stepIndex(key: StepKey): StepIndex {
  return STEP_KEYS.indexOf(key) as StepIndex;
}

export function isComplete(data: KycData): data is Required<KycData> {
  return Boolean(data.personal && data.address && data.identity && data.selfie);
}
