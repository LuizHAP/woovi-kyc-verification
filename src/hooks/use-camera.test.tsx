import { act, render, renderHook, screen } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mockCamera } from "@/test/camera";
import { useCamera } from "./use-camera";

afterEach(() => vi.restoreAllMocks());

function CameraProbe({ onReady }: { onReady: (camera: ReturnType<typeof useCamera>) => void }) {
  const camera = useCamera();
  const { attachVideo } = camera;
  useEffect(() => {
    onReady(camera);
  });
  return <video ref={attachVideo} aria-label="preview" />;
}

describe("useCamera", () => {
  it("goes live, captures a JPEG and stops the tracks", async () => {
    const { track } = mockCamera("granted");
    let camera!: ReturnType<typeof useCamera>;
    const { unmount } = render(<CameraProbe onReady={(c) => (camera = c)} />);
    await act(() => camera.start());
    expect(camera.status).toBe("live");
    expect((screen.getByLabelText("preview") as HTMLVideoElement).srcObject).toBeTruthy();

    let file: File | null = null;
    await act(async () => {
      file = await camera.capture();
    });
    expect(file).toMatchObject({ name: "selfie.jpg", type: "image/jpeg" });

    act(() => camera.stop());
    expect(track.stop).toHaveBeenCalled();
    expect(camera.status).toBe("idle");
    unmount();
  });

  it.each([
    ["NotAllowedError", "denied"],
    ["NotFoundError", "unavailable"],
    ["NotReadableError", "busy"],
    ["missing", "unavailable"],
  ] as const)("maps %s to %s", async (outcome, status) => {
    mockCamera(outcome);
    const { result } = renderHook(() => useCamera());
    await act(() => result.current.start());
    expect(result.current.status).toBe(status);
  });

  it("stops the camera on unmount", async () => {
    const { track } = mockCamera("granted");
    const { result, unmount } = renderHook(() => useCamera());
    await act(() => result.current.start());
    unmount();
    expect(track.stop).toHaveBeenCalled();
  });

  it("returns null when capturing without a live camera", async () => {
    mockCamera("granted");
    const { result } = renderHook(() => useCamera());
    expect(await result.current.capture()).toBeNull();
  });
});
