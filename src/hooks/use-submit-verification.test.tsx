import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as service from "@/services/verification";
import { addressFixture, identityFixture, personalFixture, selfieFixture } from "@/test/fixtures";
import { useSubmitVerification } from "./use-submit-verification";

afterEach(() => vi.restoreAllMocks());

const data = { personal: personalFixture, address: addressFixture(), identity: identityFixture(), selfie: selfieFixture() };

describe("useSubmitVerification", () => {
  it("sends only file metadata and returns the receipt", async () => {
    const receipt = { referenceNumber: "KYC-ABCDEFGH", submittedAt: "2026-12-01T12:00:00.000Z" };
    const spy = vi.spyOn(service, "submitVerification").mockResolvedValue(receipt);
    const { result } = renderHook(() => useSubmitVerification());
    await expect(result.current(data)).resolves.toEqual(receipt);
    const payload = spy.mock.calls[0]?.[0];
    expect(payload?.address.proofOfAddress).toEqual({ name: "bill.pdf", size: 1024, kind: "pdf" });
    expect(payload?.selfie).toEqual({ name: "selfie.jpg", size: 1024, kind: "jpeg", source: "camera" });
    expect(JSON.stringify(payload)).not.toContain("file\":");
  });

  it("aborts a pending submission on unmount", async () => {
    let signal: AbortSignal | undefined;
    vi.spyOn(service, "submitVerification").mockImplementation((_payload, options) => {
      signal = options?.signal;
      return new Promise(() => {});
    });
    const { result, unmount } = renderHook(() => useSubmitVerification());
    act(() => {
      void result.current(data);
    });
    unmount();
    expect(signal?.aborted).toBe(true);
  });
});
