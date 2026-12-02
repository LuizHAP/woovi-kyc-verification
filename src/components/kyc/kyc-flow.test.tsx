import { act, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { addressFixture, identityFixture, personalFixture, selfieFixture } from "@/test/fixtures";
import { toDraft, writeDraft } from "@/lib/draft";
import { renderWithProviders } from "@/test/render";
import { initialFlowState, type FlowState } from "./flow-reducer";
import { KycFlow } from "./kyc-flow";

const onAddress: FlowState = { ...initialFlowState, currentStep: 1, completedSteps: [0], data: { personal: personalFixture } };

const onReview: FlowState = {
  ...initialFlowState,
  currentStep: 4,
  completedSteps: [0, 1, 2, 3],
  data: { personal: personalFixture, address: addressFixture(), identity: identityFixture(), selfie: selfieFixture() },
};

afterEach(() => vi.useRealTimers());

describe("KycFlow", () => {
  it("starts on the personal information step", () => {
    renderWithProviders(<KycFlow />);
    expect(screen.getByRole("heading", { level: 2, name: "Personal information" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Verification progress" })).toBeInTheDocument();
  });

  it("goes back keeping the saved values and moves focus to the step heading", async () => {
    const { user } = renderWithProviders(<KycFlow initialState={onAddress} />);
    await user.click(screen.getByRole("button", { name: "Back" }));
    const heading = await screen.findByRole("heading", { level: 2, name: "Personal information" });
    expect(heading).toHaveFocus();
    expect(screen.getByRole("status", { name: "" })).toHaveTextContent("Step 1 of 5: Personal information");
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue("Maria Silva");
  });

  it("clears the step announcement after a few seconds", () => {
    vi.useFakeTimers();
    renderWithProviders(<KycFlow initialState={onAddress} />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    const status = screen.getByRole("status", { name: "" });
    expect(status).toHaveTextContent("Step 1 of 5: Personal information");
    act(() => vi.advanceTimersByTime(4000));
    expect(status).toBeEmptyDOMElement();
  });

  it("lets the user jump to a completed step from the stepper", async () => {
    const { user } = renderWithProviders(<KycFlow initialState={onAddress} />);
    await user.click(screen.getByRole("button", { name: /Personal/ }));
    expect(await screen.findByRole("heading", { level: 2, name: "Personal information" })).toBeInTheDocument();
  });

  it("returns to the review after editing a step from it", async () => {
    const { user } = renderWithProviders(<KycFlow initialState={onReview} />);
    await user.click(screen.getByRole("button", { name: "Edit Personal information" }));
    await user.click(await screen.findByRole("button", { name: "Save and return to review" }));
    expect(await screen.findByRole("heading", { level: 2, name: "Review and submit" }, { timeout: 2000 })).toBeInTheDocument();
  });

  it("replaces the flow with the success screen after submission", () => {
    renderWithProviders(
      <KycFlow initialState={{ ...onReview, status: "submitted", receipt: { referenceNumber: "KYC-ABCDEFGH", submittedAt: "2026-12-01T12:00:00.000Z" } }} />,
    );
    expect(screen.getByRole("heading", { name: "Verification submitted" })).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Verification progress" })).toBeNull();
  });

  it("restores a draft after a reload and says so", async () => {
    writeDraft(toDraft({ currentStep: 0, completedSteps: [], data: {}, pending: { personal: { fullName: "Maria Draft" } } }));
    renderWithProviders(<KycFlow />);
    expect(await screen.findByText("Draft restored")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue("Maria Draft");
  });

  it("empties the visible form when the step is cleared", async () => {
    const { user } = renderWithProviders(<KycFlow initialState={{ ...initialFlowState, data: { personal: personalFixture }, completedSteps: [0] }} />);
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue("Maria Silva");
    await user.click(screen.getByRole("button", { name: "Clear step" }));
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Clear step" }));
    expect(await screen.findByRole("textbox", { name: "Full name" })).toHaveValue("");
  });
});
