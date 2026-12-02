import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addressFixture, identityFixture, personalFixture, selfieFixture } from "@/test/fixtures";
import { submitVerification, toVerificationPayload, type VerificationPayload } from "./verification";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const payload: VerificationPayload = {
  personal: {
    fullName: "Maria Silva",
    email: "maria@example.com",
    phoneCountry: "BR",
    phoneNumber: "11912345678",
    birthDate: "1990-05-10",
    country: "BR",
  },
  address: {
    street: "Av. Paulista, 1000",
    city: "São Paulo",
    state: "SP",
    postalCode: "01310100",
    proofOfAddress: { name: "bill.pdf", size: 1000, kind: "pdf" },
  },
  identity: {
    documentType: "rg",
    cpf: "52998224725",
    documentNumber: "123456789",
    documentFront: { name: "front.png", size: 1000, kind: "png" },
    documentBack: { name: "back.png", size: 1000, kind: "png" },
  },
  selfie: { name: "selfie.jpg", size: 1000, kind: "jpeg", source: "camera" },
  acceptedTerms: true,
};

describe("submitVerification", () => {
  it("resolves with a reference number after the delay", async () => {
    const promise = submitVerification(payload);
    await vi.advanceTimersByTimeAsync(1200);
    const receipt = await promise;
    expect(receipt.referenceNumber).toMatch(/^KYC-[A-Z0-9]{8}$/);
    expect(new Date(receipt.submittedAt).toString()).not.toBe("Invalid Date");
  });

  it("fails when the full name starts with Fail", async () => {
    const promise = submitVerification({ ...payload, personal: { ...payload.personal, fullName: "Fail Test" } });
    const settled = promise.catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(1200);
    expect(await settled).toEqual(new Error("SUBMISSION_FAILED"));
  });

  it("rejects with AbortError when aborted", async () => {
    const controller = new AbortController();
    const promise = submitVerification(payload, { signal: controller.signal });
    controller.abort();
    await expect(promise).rejects.toMatchObject({ name: "AbortError" });
  });
});

describe("toVerificationPayload", () => {
  const data = { personal: personalFixture, address: addressFixture(), identity: identityFixture(), selfie: selfieFixture() };

  it("sends file metadata instead of the files", () => {
    const result = toVerificationPayload(data);
    expect(result.identity.documentFront).toEqual({ name: "front.png", size: 1024, kind: "png" });
    expect(result.identity.documentBack).toEqual({ name: "back.png", size: 1024, kind: "png" });
    expect(result.selfie).toEqual({ name: "selfie.jpg", size: 1024, kind: "jpeg", source: "camera" });
  });

  it("sends a null back side for a document without one", () => {
    const identity = { ...identityFixture(), documentType: "passport" as const, documentBack: null };
    expect(toVerificationPayload({ ...data, identity }).identity.documentBack).toBeNull();
  });
});
