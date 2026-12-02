import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COUNTDOWN_MS, HOLD_MS, type ChallengeKind, type FaceMeasures, type FaceReading } from "@/lib/liveness";
import { loadFaceTracker, type FaceTracker } from "@/services/face-tracker";
import { useLiveness } from "./use-liveness";

vi.mock("@/services/face-tracker", () => ({ loadFaceTracker: vi.fn() }));

const neutral: FaceMeasures = { cx: 0.5, cy: 0.45, width: 0.3, yaw: 0.5, blink: 0.05, smile: 0.02, jaw: 0.02 };
const face = (pose: Partial<FaceMeasures> = {}): FaceReading => ({ faces: 1, face: { ...neutral, ...pose } });
const POSE: Record<ChallengeKind, Partial<FaceMeasures>[]> = {
  blink: [{ blink: 0.8 }, { blink: 0.05 }],
  left: [{ yaw: 0.3 }],
  right: [{ yaw: 0.72 }],
  smile: [{ smile: 0.7 }],
  mouth: [{ jaw: 0.6 }],
};

let frames = new Map<number, FrameRequestCallback>();
let nextFrame = 0;
let clock = 0;
let reading: FaceReading = { faces: 0 };
let tracker: { read: ReturnType<typeof vi.fn>; close: ReturnType<typeof vi.fn> };
const video = document.createElement("video");

function step(ms = 33, at = clock + ms) {
  clock = at;
  const pending = [...frames.values()];
  frames = new Map();
  act(() => pending.forEach((callback) => callback(clock)));
}

function hold(next: FaceReading, ms: number) {
  reading = next;
  for (let elapsed = 0; elapsed < ms; elapsed += 33) step();
}

beforeEach(() => {
  frames = new Map();
  clock = 0;
  reading = { faces: 0 };
  tracker = { read: vi.fn(() => reading), close: vi.fn() };
  vi.mocked(loadFaceTracker).mockResolvedValue(tracker as unknown as FaceTracker);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    nextFrame += 1;
    frames.set(nextFrame, callback);
    return nextFrame;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  vi.spyOn(performance, "now").mockImplementation(() => clock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function ready(options: Partial<Parameters<typeof useLiveness>[0]> = {}) {
  const view = renderHook((props: Parameters<typeof useLiveness>[0]) => useLiveness(props), {
    initialProps: { video, active: true, onPassed: vi.fn(), ...options },
  });
  await waitFor(() => expect(view.result.current.status).toBe("ready"));
  return view;
}

describe("useLiveness", () => {
  it("stays idle and downloads nothing until it is active", () => {
    const { result } = renderHook(() => useLiveness({ video, active: false, onPassed: vi.fn() }));
    expect(result.current).toMatchObject({ status: "idle", state: null, reading: null });
    expect(loadFaceTracker).not.toHaveBeenCalled();
  });

  it("loads the tracker once it is active", async () => {
    const { result } = renderHook(() => useLiveness({ video, active: true, onPassed: vi.fn() }));
    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(loadFaceTracker).toHaveBeenCalledTimes(1);
  });

  it("reads one frame per animation frame and feeds the session", async () => {
    const { result } = await ready();
    reading = face();
    step();
    expect(tracker.read).toHaveBeenCalledWith(video, 33);
    expect(result.current.reading).toEqual(face());
    expect(result.current.state).toMatchObject({ phase: "positioning", placement: "ok" });
    step();
    expect(tracker.read).toHaveBeenCalledTimes(2);
  });

  it("keeps frame timestamps increasing", async () => {
    await ready();
    step(0, 50);
    step(0, 50);
    expect(tracker.read.mock.calls.map(([, at]) => at)).toEqual([50, 51]);
  });

  it("reports a pass once and stops reading frames", async () => {
    const onPassed = vi.fn();
    const { result } = await ready({ onPassed });
    hold(face(), HOLD_MS + COUNTDOWN_MS + 100);
    for (const kind of result.current.state!.challenges) {
      for (const pose of POSE[kind]) hold(face(pose), 100);
      hold(face(), 100);
    }
    expect(result.current.state!.phase).toBe("passed");
    expect(onPassed).toHaveBeenCalledTimes(1);
    expect(frames.size).toBe(0);
  });

  it("stops reading frames when the check fails", async () => {
    const { result } = await ready();
    reading = { faces: 2 };
    step();
    expect(result.current.state).toMatchObject({ phase: "failed", failure: { reason: "multipleFaces" } });
    expect(frames.size).toBe(0);
  });

  it("draws the challenges from the given random source", async () => {
    const { result } = await ready({ random: () => 0 });
    step();
    expect(result.current.state!.challenges).toEqual(["left", "right", "smile"]);
  });

  it("starts a new session on restart", async () => {
    const { result } = await ready();
    reading = { faces: 2 };
    step();
    act(() => result.current.restart());
    reading = face();
    step();
    expect(result.current.state).toMatchObject({ phase: "positioning", index: 0, failure: null });
  });

  it("waits for the video element", async () => {
    const view = await ready({ video: null });
    expect(frames.size).toBe(0);
    view.rerender({ video, active: true, onPassed: vi.fn() });
    step();
    expect(tracker.read).toHaveBeenCalledTimes(1);
  });

  it("clears the session and stops when it becomes inactive", async () => {
    const view = await ready();
    step();
    view.rerender({ video, active: false, onPassed: vi.fn() });
    expect(view.result.current).toMatchObject({ status: "ready", state: null, reading: null });
    expect(frames.size).toBe(0);
  });

  it("is unavailable when the tracker cannot load", async () => {
    vi.mocked(loadFaceTracker).mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useLiveness({ video, active: true, onPassed: vi.fn() }));
    await waitFor(() => expect(result.current.status).toBe("unavailable"));
  });

  it("closes the tracker when it unmounts", async () => {
    const view = await ready();
    view.unmount();
    expect(tracker.close).toHaveBeenCalled();
  });

  it("closes a tracker that finishes loading after it was turned off", async () => {
    let resolve: (value: FaceTracker) => void = () => {};
    vi.mocked(loadFaceTracker).mockReturnValue(new Promise((done) => (resolve = done)));
    const view = renderHook((props: Parameters<typeof useLiveness>[0]) => useLiveness(props), {
      initialProps: { video, active: true, onPassed: vi.fn() },
    });
    view.rerender({ video, active: false, onPassed: vi.fn() });
    await act(async () => resolve(tracker as unknown as FaceTracker));
    expect(tracker.close).toHaveBeenCalled();
    expect(view.result.current.status).toBe("idle");
  });

  it("ignores a failed download after it was turned off", async () => {
    let reject: (error: Error) => void = () => {};
    vi.mocked(loadFaceTracker).mockReturnValue(new Promise((_, fail) => (reject = fail)));
    const view = renderHook((props: Parameters<typeof useLiveness>[0]) => useLiveness(props), {
      initialProps: { video, active: true, onPassed: vi.fn() },
    });
    view.rerender({ video, active: false, onPassed: vi.fn() });
    await act(async () => reject(new Error("offline")));
    expect(view.result.current.status).toBe("idle");
  });
});
