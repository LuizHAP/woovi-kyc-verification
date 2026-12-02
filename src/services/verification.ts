import type { FileKind } from "@/lib/validation/file";
import type { KycData, VerificationReceipt } from "@/lib/kyc";
import type { AddressText } from "@/lib/validation/address";
import type { IdentityText } from "@/lib/validation/identity";
import type { PersonalInfo } from "@/lib/validation/personal-info";
import { delay } from "./abort";

export type FileMeta = { name: string; size: number; kind: FileKind };

export interface VerificationPayload {
  personal: PersonalInfo;
  address: AddressText & { proofOfAddress: FileMeta };
  identity: IdentityText & { documentFront: FileMeta; documentBack: FileMeta | null };
  selfie: FileMeta & { source: "camera" | "upload" };
  acceptedTerms: true;
}

const REFERENCE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function referenceNumber(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return `KYC-${Array.from(bytes, (b) => REFERENCE_ALPHABET[b % REFERENCE_ALPHABET.length]).join("")}`;
}

function meta({ name, size, kind }: { name: string; size: number; kind: FileKind }): FileMeta {
  return { name, size, kind };
}

export function toVerificationPayload(data: Required<KycData>): VerificationPayload {
  const { proofOfAddress, ...address } = data.address;
  const { documentFront, documentBack, ...identity } = data.identity;
  return {
    personal: data.personal,
    address: { ...address, proofOfAddress: meta(proofOfAddress) },
    identity: { ...identity, documentFront: meta(documentFront), documentBack: documentBack ? meta(documentBack) : null },
    selfie: { ...meta(data.selfie.selfie), source: data.selfie.source },
    acceptedTerms: true,
  };
}

export async function submitVerification(
  payload: VerificationPayload,
  { signal, delayMs = 1200 }: { signal?: AbortSignal; delayMs?: number } = {},
): Promise<VerificationReceipt> {
  await delay(delayMs, signal);
  if (payload.personal.fullName.trim().startsWith("Fail")) throw new Error("SUBMISSION_FAILED");
  return { referenceNumber: referenceNumber(), submittedAt: new Date().toISOString() };
}
