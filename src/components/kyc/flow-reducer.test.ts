import { describe, expect, it } from "vitest";
import { canGoTo, flowReducer, initialFlowState, type FlowState } from "./flow-reducer";
import { addressFixture, identityFixture, personalFixture, selfieFixture } from "@/test/fixtures";

function withCompleted(steps: FlowState["completedSteps"], currentStep: FlowState["currentStep"]): FlowState {
  return {
    ...initialFlowState,
    currentStep,
    completedSteps: steps,
    data: { personal: personalFixture, address: addressFixture(), identity: identityFixture(), selfie: selfieFixture() },
  };
}

describe("flowReducer", () => {
  it("saves a step and marks it completed", () => {
    const state = flowReducer(initialFlowState, { type: "SAVE_STEP", step: "personal", values: personalFixture });
    expect(state.data.personal).toEqual(personalFixture);
    expect(state.completedSteps).toEqual([0]);
  });

  it("moves forward and back within bounds", () => {
    expect(flowReducer(initialFlowState, { type: "BACK" }).currentStep).toBe(0);
    const next = flowReducer(initialFlowState, { type: "NEXT" });
    expect(next.currentStep).toBe(1);
    expect(flowReducer(next, { type: "BACK" }).currentStep).toBe(1 - 1);
    expect(flowReducer({ ...initialFlowState, currentStep: 4 }, { type: "NEXT" }).currentStep).toBe(4);
  });

  it("only jumps to steps whose previous steps are all completed", () => {
    const state = withCompleted([0], 1);
    expect(flowReducer(state, { type: "GO_TO_STEP", step: 3 }).currentStep).toBe(1);
    expect(flowReducer(state, { type: "GO_TO_STEP", step: 0 }).currentStep).toBe(0);
    const back = withCompleted([0, 1, 2], 0);
    expect(flowReducer(back, { type: "GO_TO_STEP", step: 3 }).currentStep).toBe(3);
    expect(canGoTo(withCompleted([0, 2], 0), 3)).toBe(false);
  });

  it("returns to review after editing from review", () => {
    const review = withCompleted([0, 1, 2, 3], 4);
    const editing = flowReducer(review, { type: "EDIT_FROM_REVIEW", step: 1 });
    expect(editing).toMatchObject({ currentStep: 1, returnToReview: true });
    const back = flowReducer(editing, { type: "NEXT" });
    expect(back).toMatchObject({ currentStep: 4, returnToReview: false });
  });

  it("clears only the current step", () => {
    const state = flowReducer(withCompleted([0, 1], 1), { type: "CLEAR_STEP" });
    expect(state.data.address).toBeUndefined();
    expect(state.data.personal).toEqual(personalFixture);
    expect(state.completedSteps).toEqual([0]);
  });

  it("has nothing to clear on the review step", () => {
    const review = withCompleted([0, 1, 2, 3], 4);
    expect(flowReducer(review, { type: "CLEAR_STEP" })).toBe(review);
  });

  it("resets to the initial state and remounts the forms", () => {
    const state = withCompleted([0, 1, 2, 3], 4);
    expect(flowReducer(state, { type: "RESET" })).toEqual({ ...initialFlowState, revision: state.revision + 1 });
  });

  it("remounts the current form when the step is cleared", () => {
    const state = withCompleted([0, 1], 1);
    expect(flowReducer(state, { type: "CLEAR_STEP" }).revision).toBe(state.revision + 1);
  });

  it("keeps values typed but not yet saved", () => {
    const state = flowReducer(initialFlowState, { type: "UPDATE_PENDING", step: "address", values: { street: "Rua A", city: "" } });
    expect(state.pending.address).toEqual({ street: "Rua A", city: "" });
    expect(state.completedSteps).toEqual([]);
    const saved = flowReducer(state, { type: "SAVE_STEP", step: "address", values: addressFixture() });
    expect(saved.pending.address).toBeUndefined();
  });

  it("handles the submission lifecycle and ignores duplicate submits", () => {
    const submitting = flowReducer(withCompleted([0, 1, 2, 3], 4), { type: "SUBMIT_START" });
    expect(submitting.status).toBe("submitting");
    expect(flowReducer(submitting, { type: "SUBMIT_START" })).toBe(submitting);
    expect(flowReducer(submitting, { type: "RESET" })).toBe(submitting);

    const failed = flowReducer(submitting, { type: "SUBMIT_FAILURE" });
    expect(failed.status).toBe("failed");
    expect(failed.data).toEqual(submitting.data);
    expect(flowReducer(failed, { type: "SUBMIT_START" }).status).toBe("submitting");

    const receipt = { referenceNumber: "KYC-ABCDEFGH", submittedAt: "2026-12-01T12:00:00.000Z" };
    expect(flowReducer(submitting, { type: "SUBMIT_SUCCESS", receipt })).toMatchObject({ status: "submitted", receipt });
  });

  it("restores a draft, keeping steps that need files incomplete", () => {
    const state = flowReducer(initialFlowState, {
      type: "RESTORE_DRAFT",
      draft: {
        currentStep: 3,
        completedSteps: [0, 1, 2],
        data: {
          personal: personalFixture,
          address: { street: "Av. Paulista, 1000", city: "São Paulo", state: "SP", postalCode: "01310100" },
          identity: { documentType: "rg", cpf: "52998224725", documentNumber: "123456789" },
        },
      },
    });
    expect(state.data.personal).toEqual(personalFixture);
    expect(state.data.address).toBeUndefined();
    expect(state.pending.address).toMatchObject({ city: "São Paulo" });
    expect(state.pending.identity).toMatchObject({ cpf: "52998224725" });
    expect(state.completedSteps).toEqual([0]);
    expect(state.currentStep).toBe(1);
    expect(state.draftRestored).toBe(true);
  });

  it("restores incomplete personal data as pending", () => {
    const state = flowReducer(initialFlowState, {
      type: "RESTORE_DRAFT",
      draft: { currentStep: 0, completedSteps: [], data: { personal: { fullName: "Maria" } } },
    });
    expect(state.data.personal).toBeUndefined();
    expect(state.pending.personal).toEqual({ fullName: "Maria" });
    expect(state.currentStep).toBe(0);
  });

  it("dismisses the restored notice", () => {
    const restored = { ...initialFlowState, draftRestored: true };
    expect(flowReducer(restored, { type: "DISMISS_DRAFT_NOTICE" }).draftRestored).toBe(false);
  });
});
