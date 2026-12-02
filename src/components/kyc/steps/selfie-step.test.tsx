import { act, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initialFlowState, type FlowState } from "@/components/kyc/flow-reducer";
import { mockCamera } from "@/test/camera";
import { addressFixture, identityFixture, makeFile, personalFixture } from "@/test/fixtures";
import { flowSpy, renderInFlow } from "@/test/render-flow";
import { SelfieStep } from "./selfie-step";

afterEach(() => vi.restoreAllMocks());

const state: FlowState = {
  ...initialFlowState,
  currentStep: 3,
  completedSteps: [0, 1, 2],
  data: { personal: personalFixture, address: addressFixture(), identity: identityFixture() },
};

describe("SelfieStep", () => {
  it("shows the instructions before turning the camera on", () => {
    const { getUserMedia } = mockCamera("granted");
    renderInFlow(<SelfieStep />, state);
    expect(screen.getByText("Keep your whole face inside the frame.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Enable camera" })).toBeInTheDocument();
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it("captures, retakes and confirms a selfie from the camera", async () => {
    const { track } = mockCamera("granted");
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Enable camera" }));
    expect(await screen.findByLabelText("Live camera preview")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Capture" }));
    expect(await screen.findByRole("img", { name: "Your selfie" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Retake" }));
    expect(await screen.findByLabelText("Live camera preview")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Capture" }));
    await user.click(await screen.findByRole("button", { name: "Use this photo" }));
    expect(track.stop).toHaveBeenCalled();
    expect(screen.getByText("Selfie ready")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(screen.getByTestId("flow-step")).toHaveTextContent("4"));
    expect(flowSpy.state.data.selfie).toMatchObject({ source: "camera", selfie: { kind: "jpeg" } });
  });

  it("falls back to an upload when camera access is denied", async () => {
    mockCamera("NotAllowedError");
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Enable camera" }));
    expect(await screen.findByText("Camera access is blocked")).toBeInTheDocument();
    await user.upload(screen.getByLabelText(/^Selfie photo/, { selector: "input" }), makeFile("png", "me.png"));
    expect(await screen.findByText("Selfie ready")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(screen.getByTestId("flow-step")).toHaveTextContent("4"));
    expect(flowSpy.state.data.selfie).toMatchObject({ source: "upload" });
  });

  it("offers an upload instead of the camera", async () => {
    mockCamera("granted");
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Upload a photo" }));
    expect(screen.getByLabelText(/^Selfie photo/, { selector: "input" })).toBeInTheDocument();
  });

  it("requires a selfie", async () => {
    mockCamera("granted");
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByText("Take or upload a selfie to continue")).toBeInTheDocument();
  });

  it("turns the camera off when leaving the step", async () => {
    const { track } = mockCamera("granted");
    const { user, unmount } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Enable camera" }));
    await screen.findByLabelText("Live camera preview");
    unmount();
    expect(track.stop).toHaveBeenCalled();
  });

  it("keeps the live preview when a frame cannot be captured", async () => {
    mockCamera("granted");
    const toBlob = vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback: BlobCallback) => callback(null));
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Enable camera" }));
    await user.click(await screen.findByRole("button", { name: "Capture" }));
    await waitFor(() => expect(toBlob).toHaveBeenCalled());
    await act(async () => {});
    expect(screen.queryByRole("button", { name: "Use this photo" })).toBeNull();
    expect(screen.getByLabelText("Live camera preview")).toBeInTheDocument();
  });

  it("turns the camera back on to retake a confirmed photo", async () => {
    const { getUserMedia } = mockCamera("granted");
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Enable camera" }));
    await user.click(await screen.findByRole("button", { name: "Capture" }));
    await user.click(await screen.findByRole("button", { name: "Use this photo" }));
    expect(screen.getByText("Selfie ready")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Retake" }));
    expect(await screen.findByLabelText("Live camera preview")).toBeInTheDocument();
    expect(screen.queryByText("Selfie ready")).toBeNull();
    expect(getUserMedia).toHaveBeenCalledTimes(2);
  });

  it("goes back to the upload field to replace an uploaded photo", async () => {
    const { getUserMedia } = mockCamera("granted");
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Upload a photo" }));
    await user.upload(screen.getByLabelText(/^Selfie photo/, { selector: "input" }), makeFile("png", "me.png"));
    expect(await screen.findByText("Selfie ready")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Retake" }));
    expect(screen.queryByText("Selfie ready")).toBeNull();
    expect(screen.getByLabelText(/^Selfie photo/, { selector: "input" })).toBeInTheDocument();
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it("switches from the upload back to the camera", async () => {
    mockCamera("granted");
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Upload a photo" }));
    await user.click(screen.getByRole("button", { name: "Enable camera" }));
    expect(await screen.findByLabelText("Live camera preview")).toBeInTheDocument();
  });
});
