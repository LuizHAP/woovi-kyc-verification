import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { initialFlowState } from "./flow-reducer";
import { flowSpy, renderInFlow } from "@/test/render-flow";
import { SuccessScreen } from "./success-screen";

describe("SuccessScreen", () => {
  it("shows the reference number and starts a new verification", async () => {
    const { user } = renderInFlow(<SuccessScreen />, {
      ...initialFlowState,
      currentStep: 4,
      status: "submitted",
      receipt: { referenceNumber: "KYC-ABCDEFGH", submittedAt: "2026-12-01T12:00:00.000Z" },
    });
    expect(screen.getByRole("heading", { name: "Verification submitted" })).toBeInTheDocument();
    expect(screen.getByText("KYC-ABCDEFGH")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Start a new verification" }));
    expect(flowSpy.state).toMatchObject({ currentStep: 0, data: {}, status: "editing", receipt: null });
  });
});
