import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { VisionFixture } from "@/test/vision-module";
import { FACE_MODEL_URL, VISION_MODULE_URL, VISION_WASM_URL, loadFaceTracker } from "./face-tracker";

const FIXTURE_URL = pathToFileURL(resolve(process.cwd(), "src/test/vision-module.ts")).href;
const onePoint = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));

beforeEach(() => {
  globalThis.visionFixture = {
    failOn: [],
    result: { faceLandmarks: [onePoint, onePoint], faceBlendshapes: [] },
    calls: { options: [], detect: [], closed: 0 },
  } satisfies VisionFixture;
});

afterEach(() => {
  globalThis.visionFixture = undefined;
});

describe("loadFaceTracker", () => {
  it("pins the MediaPipe runtime and model to exact versions", () => {
    expect(VISION_MODULE_URL).toBe("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/vision_bundle.mjs");
    expect(VISION_WASM_URL).toBe("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm");
    expect(FACE_MODEL_URL).toBe("https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task");
  });

  it("creates a video face landmarker on the GPU that can see a second face", async () => {
    await loadFaceTracker(FIXTURE_URL);
    const { calls } = globalThis.visionFixture!;
    expect(calls.wasmPath).toBe(VISION_WASM_URL);
    expect(calls.options).toEqual([
      { baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: "GPU" }, runningMode: "VIDEO", numFaces: 2, outputFaceBlendshapes: true },
    ]);
  });

  it("falls back to the CPU when the GPU cannot be used", async () => {
    globalThis.visionFixture!.failOn = ["GPU"];
    await loadFaceTracker(FIXTURE_URL);
    expect(globalThis.visionFixture!.calls.options).toMatchObject([{ baseOptions: { delegate: "GPU" } }, { baseOptions: { delegate: "CPU" } }]);
  });

  it("rejects when neither delegate works", async () => {
    globalThis.visionFixture!.failOn = ["GPU", "CPU"];
    await expect(loadFaceTracker(FIXTURE_URL)).rejects.toThrow("CPU unavailable");
  });

  it("rejects when the runtime cannot be downloaded", async () => {
    await expect(loadFaceTracker("data:text/javascript,throw new Error('offline')")).rejects.toThrow();
  });

  it("measures the face inside the part of the video the preview shows", async () => {
    const points = onePoint.map((point, i) => (i === 234 ? { x: 0.4, y: 0.45 } : i === 454 ? { x: 0.6, y: 0.45 } : point));
    globalThis.visionFixture!.result = { faceLandmarks: [points], faceBlendshapes: [] };
    const tracker = await loadFaceTracker(FIXTURE_URL);
    const video = document.createElement("video");
    for (const [key, value] of Object.entries({ videoWidth: 1280, videoHeight: 720, clientWidth: 360, clientHeight: 400 })) {
      Object.defineProperty(video, key, { value });
    }
    expect(tracker.read(video, 1).face?.width).toBeCloseTo(0.2 / ((360 / 400) * (720 / 1280)));
  });

  it("turns each video frame into a face reading and closes the landmarker", async () => {
    const tracker = await loadFaceTracker(FIXTURE_URL);
    const video = document.createElement("video");
    expect(tracker.read(video, 123)).toEqual({ faces: 2 });
    expect(globalThis.visionFixture!.calls.detect).toEqual([[video, 123]]);
    tracker.close();
    expect(globalThis.visionFixture!.calls.closed).toBe(1);
  });
});
