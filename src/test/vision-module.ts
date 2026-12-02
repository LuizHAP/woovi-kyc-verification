import type { LandmarkerResult } from "@/lib/liveness";

export interface VisionFixture {
  failOn: ("GPU" | "CPU")[];
  result: LandmarkerResult;
  calls: { wasmPath?: string; options: unknown[]; detect: [unknown, number][]; closed: number };
}

declare global {
  var visionFixture: VisionFixture | undefined;
}

const fixture = () => globalThis.visionFixture!;

export const FilesetResolver = {
  async forVisionTasks(wasmPath: string) {
    fixture().calls.wasmPath = wasmPath;
    return { wasmPath };
  },
};

export const FaceLandmarker = {
  async createFromOptions(_fileset: unknown, options: { baseOptions: { delegate: "GPU" | "CPU" } }) {
    fixture().calls.options.push(options);
    if (fixture().failOn.includes(options.baseOptions.delegate)) throw new Error(`${options.baseOptions.delegate} unavailable`);
    return {
      detectForVideo(video: unknown, timestamp: number) {
        fixture().calls.detect.push([video, timestamp]);
        return fixture().result;
      },
      close() {
        fixture().calls.closed += 1;
      },
    };
  },
};
