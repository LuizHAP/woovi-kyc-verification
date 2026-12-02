import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initialFlowState, type FlowState } from "@/components/kyc/flow-reducer";
import * as service from "@/services/verification";
import { addressFixture, identityFixture, personalFixture, selfieFixture } from "@/test/fixtures";
import { flowSpy, renderInFlow } from "@/test/render-flow";
import { ReviewStep } from "./review-step";

afterEach(() => vi.restoreAllMocks());

function reviewState(fullName = "Maria Silva"): FlowState {
  return {
    ...initialFlowState,
    currentStep: 4,
    completedSteps: [0, 1, 2, 3],
    data: { personal: { ...personalFixture, fullName }, address: addressFixture(), identity: identityFixture(), selfie: selfieFixture() },
  };
}

describe("ReviewStep", () => {
  it("summarizes every step with sensitive numbers masked", async () => {
    renderInFlow(<ReviewStep />, reviewState());
    expect(screen.getByText("Maria Silva")).toBeInTheDocument();
    expect(screen.getByText("maria@example.com")).toBeInTheDocument();
    expect(screen.getByText("***.982.247-**")).toBeInTheDocument();
    expect(screen.getByText("*****6789")).toBeInTheDocument();
    expect(screen.queryByText("529.982.247-25")).toBeNull();
    expect(screen.getByText("bill.pdf")).toBeInTheDocument();
    expect(screen.getByText("front.png")).toBeInTheDocument();
    expect(screen.getByText("back.png")).toBeInTheDocument();
    expect(await screen.findByRole("img", { name: "Your selfie" })).toBeInTheDocument();
  });

  it("opens a step for editing and returns to the review afterwards", async () => {
    const { user } = renderInFlow(<ReviewStep />, reviewState());
    await user.click(screen.getByRole("button", { name: "Edit Address" }));
    expect(flowSpy.state).toMatchObject({ currentStep: 1, returnToReview: true });
  });

  it("requires accepting the terms", async () => {
    const spy = vi.spyOn(service, "submitVerification");
    const { user } = renderInFlow(<ReviewStep />, reviewState());
    await user.click(screen.getByRole("button", { name: "Submit verification" }));
    expect(await screen.findByText("You must accept the terms to continue")).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });

  it("shows the terms in a dialog", async () => {
    const { user } = renderInFlow(<ReviewStep />, reviewState());
    await user.click(screen.getByRole("button", { name: "terms and conditions" }));
    const dialog = await screen.findByRole("dialog", { name: "Terms and conditions" });
    expect(within(dialog).getByText(/This is a demonstration/)).toBeInTheDocument();
  });

  it("submits once, shows the loading state and stores the receipt", async () => {
    const spy = vi.spyOn(service, "submitVerification");
    const { user } = renderInFlow(<ReviewStep />, reviewState());
    await user.click(screen.getByRole("checkbox", { name: /I have read and accept/ }));
    await user.click(screen.getByRole("button", { name: "Submit verification" }));
    const busy = await screen.findByRole("button", { name: "Submitting…" });
    expect(busy).toBeDisabled();
    await user.click(busy);
    expect(screen.getByRole("button", { name: "Edit Address" })).toBeDisabled();
    await waitFor(() => expect(flowSpy.state.status).toBe("submitted"), { timeout: 3000 });
    expect(spy).toHaveBeenCalledTimes(1);
    expect(flowSpy.state.receipt?.referenceNumber).toMatch(/^KYC-[A-Z0-9]{8}$/);
  });

  it("keeps the data and offers a retry when submission fails", async () => {
    const { user } = renderInFlow(<ReviewStep />, reviewState("Fail Test"));
    await user.click(screen.getByRole("checkbox", { name: /I have read and accept/ }));
    await user.click(screen.getByRole("button", { name: "Submit verification" }));
    expect(await screen.findByText(/couldn't submit your verification/, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(flowSpy.state.status).toBe("failed");
    expect(flowSpy.state.data.personal?.fullName).toBe("Fail Test");
    expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
  });

  it("renders nothing while a step is still missing", () => {
    renderInFlow(<ReviewStep />, { ...initialFlowState, currentStep: 4, completedSteps: [0], data: { personal: personalFixture } });
    expect(screen.queryByRole("heading", { name: "Review and submit" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Submit verification" })).toBeNull();
  });

  it("shows foreign postal codes as typed, a missing back side and an uploaded selfie", () => {
    const state = reviewState();
    renderInFlow(<ReviewStep />, {
      ...state,
      data: {
        personal: { ...personalFixture, country: "GB" },
        address: { ...addressFixture(), postalCode: "SW1A 1AA" },
        identity: { ...identityFixture(), documentBack: null },
        selfie: { ...selfieFixture(), source: "upload" },
      },
    });
    expect(screen.getByText("SW1A 1AA")).toBeInTheDocument();
    expect(screen.getByText("Not required")).toBeInTheDocument();
    expect(screen.getByText("Uploaded photo")).toBeInTheDocument();
  });

  it("ignores another submit while one is in progress", async () => {
    const spy = vi.spyOn(service, "submitVerification");
    const { user } = renderInFlow(<ReviewStep />, reviewState());
    await user.click(screen.getByRole("checkbox", { name: /I have read and accept/ }));
    await user.click(screen.getByRole("button", { name: "Submit verification" }));
    await screen.findByRole("button", { name: "Submitting…" });
    fireEvent.submit(document.getElementById("review-form")!);
    await waitFor(() => expect(flowSpy.state.status).toBe("submitted"), { timeout: 3000 });
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("reports a failure when the request errors", async () => {
    vi.spyOn(service, "submitVerification").mockRejectedValue(new DOMException("offline", "NetworkError"));
    const { user } = renderInFlow(<ReviewStep />, reviewState());
    await user.click(screen.getByRole("checkbox", { name: /I have read and accept/ }));
    await user.click(screen.getByRole("button", { name: "Submit verification" }));
    expect(await screen.findByText(/couldn't submit your verification/)).toBeInTheDocument();
    expect(flowSpy.state.status).toBe("failed");
  });

  it("does not report a failure when the request is aborted", async () => {
    const spy = vi.spyOn(service, "submitVerification").mockRejectedValue(new DOMException("aborted", "AbortError"));
    const { user } = renderInFlow(<ReviewStep />, reviewState());
    await user.click(screen.getByRole("checkbox", { name: /I have read and accept/ }));
    await user.click(screen.getByRole("button", { name: "Submit verification" }));
    await waitFor(() => expect(spy).toHaveBeenCalled());
    await act(async () => {});
    expect(screen.queryByText(/couldn't submit your verification/)).toBeNull();
    expect(flowSpy.state.status).not.toBe("failed");
  });
});
