import { act, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initialFlowState, type FlowState } from "@/components/kyc/flow-reducer";
import type { TrackerStatus, useLiveness } from "@/hooks/use-liveness";
import type { LivenessState } from "@/lib/liveness";
import { mockCamera } from "@/test/camera";
import { addressFixture, identityFixture, makeFile, personalFixture } from "@/test/fixtures";
import { flowSpy, renderInFlow } from "@/test/render-flow";
import { SelfieStep } from "./selfie-step";

type Options = Parameters<typeof useLiveness>[0];
type Snapshot = { status: TrackerStatus; state: LivenessState | null; reading: null; restart: () => void };

const liveness = vi.hoisted(() => {
  const listeners = new Set<() => void>();
  const store = {
    options: null as Options | null,
    snapshot: null as unknown as Snapshot,
    set(next: Partial<Snapshot>) {
      store.snapshot = { ...store.snapshot, ...next };
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return store;
});

vi.mock("@/hooks/use-liveness", async () => {
  const { useSyncExternalStore } = await import("react");
  return {
    useLiveness(options: Options) {
      liveness.options = options;
      return useSyncExternalStore(liveness.subscribe, () => liveness.snapshot);
    },
  };
});

const failed: LivenessState = {
  phase: "failed",
  challenges: ["blink", "left", "smile"],
  index: 0,
  placement: "ok",
  countdown: null,
  remainingMs: null,
  failure: { reason: "timeout", challenge: "blink" },
};

beforeEach(() => {
  liveness.options = null;
  liveness.snapshot = { status: "ready", state: null, reading: null, restart: vi.fn() };
});

afterEach(() => vi.restoreAllMocks());

const state: FlowState = {
  ...initialFlowState,
  currentStep: 3,
  completedSteps: [0, 1, 2],
  data: { personal: personalFixture, address: addressFixture(), identity: identityFixture() },
};

async function passLiveness() {
  await act(async () => liveness.options!.onPassed());
}

describe("SelfieStep", () => {
  it("shows the instructions before turning the camera on", () => {
    const { getUserMedia } = mockCamera("granted");
    renderInFlow(<SelfieStep />, state);
    expect(screen.getByText("Keep your whole face inside the frame.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Enable camera" })).toBeInTheDocument();
    expect(getUserMedia).not.toHaveBeenCalled();
    expect(liveness.options?.active).toBe(false);
  });

  it("runs the live check on the camera instead of a capture button", async () => {
    mockCamera("granted");
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Enable camera" }));
    const video = await screen.findByLabelText("Live camera preview");
    expect(liveness.options?.active).toBe(true);
    expect(liveness.options?.video).toBe(video);
    expect(within(video.parentElement!).getByRole("status")).toHaveTextContent("Place your face inside the oval");
    expect(screen.queryByRole("button", { name: "Capture" })).toBeNull();
  });

  it("takes the photo when the live check passes, then retakes and confirms it", async () => {
    const { track } = mockCamera("granted");
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Enable camera" }));
    await screen.findByLabelText("Live camera preview");

    await passLiveness();
    expect(await screen.findByRole("img", { name: "Your selfie" })).toBeInTheDocument();
    expect(liveness.options?.active).toBe(false);
    await user.click(screen.getByRole("button", { name: "Retake" }));
    expect(await screen.findByLabelText("Live camera preview")).toBeInTheDocument();
    expect(liveness.options?.active).toBe(true);

    await passLiveness();
    await user.click(await screen.findByRole("button", { name: "Use this photo" }));
    expect(track.stop).toHaveBeenCalled();
    expect(screen.getByText("Selfie ready")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(screen.getByTestId("flow-step")).toHaveTextContent("4"));
    expect(flowSpy.state.data.selfie).toMatchObject({ source: "camera", selfie: { kind: "jpeg" } });
  });

  it("offers to try again after a failed check", async () => {
    mockCamera("granted");
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Enable camera" }));
    const video = await screen.findByLabelText("Live camera preview");
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();

    act(() => liveness.set({ state: failed }));
    expect(within(video.parentElement!).getByRole("status")).toHaveTextContent("Time ran out on: Blink");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(liveness.snapshot.restart).toHaveBeenCalled();
  });

  it("falls back to an upload when the live check cannot start", async () => {
    const { track } = mockCamera("granted");
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Enable camera" }));
    await screen.findByLabelText("Live camera preview");

    act(() => liveness.set({ status: "unavailable" }));
    expect(await screen.findByText("Live check unavailable")).toBeInTheDocument();
    expect(track.stop).toHaveBeenCalled();
    expect(screen.queryByLabelText("Live camera preview")).toBeNull();
    expect(screen.queryByRole("button", { name: "Enable camera" })).toBeNull();

    await user.upload(screen.getByLabelText(/^Selfie photo/, { selector: "input" }), makeFile("png", "me.png"));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(screen.getByTestId("flow-step")).toHaveTextContent("4"));
    expect(flowSpy.state.data.selfie).toMatchObject({ source: "upload" });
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
    await screen.findByLabelText("Live camera preview");
    await passLiveness();
    await waitFor(() => expect(toBlob).toHaveBeenCalled());
    expect(screen.queryByRole("button", { name: "Use this photo" })).toBeNull();
    expect(screen.getByLabelText("Live camera preview")).toBeInTheDocument();
  });

  it("turns the camera back on to retake a confirmed photo", async () => {
    const { getUserMedia } = mockCamera("granted");
    const { user } = renderInFlow(<SelfieStep />, state);
    await user.click(screen.getByRole("button", { name: "Enable camera" }));
    await screen.findByLabelText("Live camera preview");
    await passLiveness();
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
