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
    const context = vi.mocked(HTMLCanvasElement.prototype.getContext).mock.results[0]?.value as CanvasRenderingContext2D;
    expect(context.drawImage).toHaveBeenCalledWith(expect.any(HTMLVideoElement), 0, 0, 640, 480);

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

  it("maps an unknown camera error to unavailable", async () => {
    const getUserMedia = vi.fn(async () => {
      throw new TypeError("constraints");
    });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
    const { result } = renderHook(() => useCamera());
    await act(() => result.current.start());
    expect(result.current.status).toBe("unavailable");
  });

  it("stops without a video element attached", async () => {
    const { track } = mockCamera("granted");
    const { result } = renderHook(() => useCamera());
    await act(() => result.current.start());
    act(() => result.current.stop());
    expect(track.stop).toHaveBeenCalled();
    expect(result.current.status).toBe("idle");
  });

  it("shows the stream on a video attached after the camera went live", async () => {
    mockCamera("granted");
    const { result } = renderHook(() => useCamera());
    await act(() => result.current.start());
    const video = document.createElement("video");
    act(() => result.current.attachVideo(video));
    expect(video.srcObject).toBeTruthy();
  });

  it("stays live when the browser refuses to autoplay the preview", async () => {
    mockCamera("granted");
    // A plain function, not a spy: a spy subscribes to the returned promise and would hide an unhandled rejection.
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException("autoplay", "NotAllowedError"));
    let camera!: ReturnType<typeof useCamera>;
    render(<CameraProbe onReady={(c) => (camera = c)} />);
    await act(() => camera.start());
    expect(camera.status).toBe("live");
    expect((screen.getByLabelText("preview") as HTMLVideoElement).srcObject).toBeTruthy();
  });

  it("captures at the video's own resolution", async () => {
    mockCamera("granted");
    let camera!: ReturnType<typeof useCamera>;
    render(<CameraProbe onReady={(c) => (camera = c)} />);
    await act(() => camera.start());
    const video = screen.getByLabelText("preview") as HTMLVideoElement;
    Object.defineProperty(video, "videoWidth", { configurable: true, value: 1280 });
    Object.defineProperty(video, "videoHeight", { configurable: true, value: 720 });
    let file: File | null = null;
    await act(async () => {
      file = await camera.capture();
    });
    expect(file).not.toBeNull();
    const context = vi.mocked(HTMLCanvasElement.prototype.getContext).mock.results[0]?.value as CanvasRenderingContext2D;
    expect(context.drawImage).toHaveBeenCalledWith(video, 0, 0, 1280, 720);
  });

  it("returns null when the canvas has no 2D context", async () => {
    mockCamera("granted");
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);
    let camera!: ReturnType<typeof useCamera>;
    render(<CameraProbe onReady={(c) => (camera = c)} />);
    await act(() => camera.start());
    expect(await camera.capture()).toBeNull();
  });

  it("returns null when the canvas cannot encode the frame", async () => {
    mockCamera("granted");
    vi.mocked(HTMLCanvasElement.prototype.toBlob).mockImplementation((callback: BlobCallback) => callback(null));
    let camera!: ReturnType<typeof useCamera>;
    render(<CameraProbe onReady={(c) => (camera = c)} />);
    await act(() => camera.start());
    expect(await camera.capture()).toBeNull();
  });

  it("returns null when capturing without a live camera", async () => {
    mockCamera("granted");
    const { result } = renderHook(() => useCamera());
    expect(await result.current.capture()).toBeNull();
  });
});
