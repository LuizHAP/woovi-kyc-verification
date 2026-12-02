import { describe, expect, it } from "vitest";
import { addressFixture, identityFixture, personalFixture, selfieFixture } from "@/test/fixtures";
import { isComplete, LAST_STEP, STEP_KEYS, stepIndex } from "./kyc";

describe("stepIndex", () => {
  it("maps each step key to its position", () => {
    expect(STEP_KEYS.map(stepIndex)).toEqual([0, 1, 2, 3, 4]);
    expect(stepIndex("review")).toBe(LAST_STEP);
  });
});

describe("isComplete", () => {
  const data = { personal: personalFixture, address: addressFixture(), identity: identityFixture(), selfie: selfieFixture() };

  it("is true when every step has data", () => {
    expect(isComplete(data)).toBe(true);
  });

  it.each(["personal", "address", "identity", "selfie"] as const)("is false without %s", (key) => {
    expect(isComplete({ ...data, [key]: undefined })).toBe(false);
  });
});
