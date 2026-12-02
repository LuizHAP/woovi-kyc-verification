import { coverArea, toFaceReading, type FaceReading, type LandmarkerResult } from "@/lib/liveness";

const VISION_BASE = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3";
export const VISION_MODULE_URL = `${VISION_BASE}/vision_bundle.mjs`;
export const VISION_WASM_URL = `${VISION_BASE}/wasm`;
export const FACE_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

type Delegate = "GPU" | "CPU";

interface Landmarker {
  detectForVideo(video: HTMLVideoElement, timestamp: number): LandmarkerResult;
  close(): void;
}

interface VisionModule {
  FilesetResolver: { forVisionTasks(wasmPath: string): Promise<unknown> };
  FaceLandmarker: {
    createFromOptions(
      fileset: unknown,
      options: { baseOptions: { modelAssetPath: string; delegate: Delegate }; runningMode: "VIDEO"; numFaces: number; outputFaceBlendshapes: boolean },
    ): Promise<Landmarker>;
  };
}

export interface FaceTracker {
  read(video: HTMLVideoElement, timestamp: number): FaceReading;
  close(): void;
}

export async function loadFaceTracker(moduleUrl = VISION_MODULE_URL): Promise<FaceTracker> {
  // Loaded at runtime so ~10 MB of WebAssembly only downloads once the camera is on (research L1).
  const vision = (await import(/* turbopackIgnore: true */ /* @vite-ignore */ moduleUrl)) as VisionModule;
  const fileset = await vision.FilesetResolver.forVisionTasks(VISION_WASM_URL);
  const create = (delegate: Delegate) =>
    vision.FaceLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate },
      runningMode: "VIDEO",
      numFaces: 2,
      outputFaceBlendshapes: true,
    });
  const landmarker = await create("GPU").catch(() => create("CPU"));
  return {
    read: (video, timestamp) =>
      toFaceReading(landmarker.detectForVideo(video, timestamp), coverArea(video.videoWidth, video.videoHeight, video.clientWidth, video.clientHeight)),
    close: () => landmarker.close(),
  };
}
