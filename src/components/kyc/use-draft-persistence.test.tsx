import { act, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DRAFT_KEY, readDraft, toDraft, writeDraft } from "@/lib/draft";
import { personalFixture } from "@/test/fixtures";
import { flowSpy, renderInFlow } from "@/test/render-flow";
import { initialFlowState } from "./flow-reducer";
import { useDraftPersistence } from "./use-draft-persistence";
import { useMultiStepForm } from "./use-multi-step-form";

afterEach(() => vi.useRealTimers());

function Persist() {
  useDraftPersistence();
  const { dispatch } = useMultiStepForm();
  return (
    <button type="button" onClick={() => dispatch({ type: "UPDATE_PENDING", step: "personal", values: { fullName: "Maria" } })}>
      type
    </button>
  );
}

describe("useDraftPersistence", () => {
  it("restores a saved draft on mount, without completing steps that need files", () => {
    writeDraft(
      toDraft({
        currentStep: 2,
        completedSteps: [0, 1],
        data: { personal: personalFixture },
        pending: { address: { street: "Rua A", city: "Recife", state: "PE", postalCode: "50000000" } },
      }),
    );
    renderInFlow(<Persist />);
    expect(flowSpy.state).toMatchObject({ currentStep: 1, completedSteps: [0], draftRestored: true });
    expect(flowSpy.state.pending.address?.street).toBe("Rua A");
  });

  it("saves changes 300 ms after the last one", async () => {
    vi.useFakeTimers();
    renderInFlow(<Persist />);
    act(() => screen.getByRole("button").click());
    act(() => vi.advanceTimersByTime(299));
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
    act(() => vi.advanceTimersByTime(1));
    expect(readDraft()?.data.personal?.fullName).toBe("Maria");
  });

  it("deletes the draft after a successful submission", () => {
    writeDraft(toDraft({ currentStep: 0, completedSteps: [], data: {}, pending: { personal: { fullName: "Maria" } } }));
    renderInFlow(<Persist />, { ...initialFlowState, status: "submitted", receipt: { referenceNumber: "KYC-ABCDEFGH", submittedAt: "2026-12-01T12:00:00.000Z" } });
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
  });
});
