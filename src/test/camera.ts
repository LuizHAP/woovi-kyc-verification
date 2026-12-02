import { vi } from "vitest";

export function mockCamera(outcome: "granted" | "NotAllowedError" | "NotFoundError" | "NotReadableError" | "missing" = "granted") {
  const track = { stop: vi.fn(), kind: "video" };
  const stream = { getTracks: () => [track] } as unknown as MediaStream;
  const getUserMedia = vi.fn(async () => {
    if (outcome === "granted") return stream;
    throw new DOMException("camera", outcome);
  });
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: outcome === "missing" ? undefined : { getUserMedia },
  });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage: vi.fn(), translate: vi.fn(), scale: vi.fn() } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (callback: BlobCallback) {
    callback(new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0])], { type: "image/jpeg" }));
  });
  return { track, getUserMedia };
}
