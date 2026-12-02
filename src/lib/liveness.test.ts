import { describe, expect, it } from "vitest";
import {
  COUNTDOWN_MS,
  HOLD_MS,
  STEP_TIMEOUT_MS,
  createLivenessSession,
  drawChallenges,
  placementOf,
  coverArea,
  toFaceReading,
  type ChallengeKind,
  type FaceMeasures,
  type FaceReading,
  type LandmarkerResult,
} from "./liveness";

const FRAME_MS = 33;
const neutral: FaceMeasures = { cx: 0.5, cy: 0.45, width: 0.3, yaw: 0.5, blink: 0.05, smile: 0.02, jaw: 0.02 };
const face = (pose: Partial<FaceMeasures> = {}): FaceReading => ({ faces: 1, face: { ...neutral, ...pose } });
const poses: Record<ChallengeKind, Partial<FaceMeasures>[]> = {
  blink: [{ blink: 0.8 }, { blink: 0.05 }],
  left: [{ yaw: 0.3 }],
  right: [{ yaw: 0.72 }],
  smile: [{ smile: 0.7 }],
  mouth: [{ jaw: 0.6 }],
};

function play(challenges: ChallengeKind[]) {
  const session = createLivenessSession(challenges, 0);
  let now = 0;
  const feed = (reading: FaceReading, ms = FRAME_MS) => {
    const end = now + ms;
    let state = session.state;
    for (; now < end; now += FRAME_MS) state = session.update(reading, now);
    return state;
  };
  const getReady = () => feed(face(), HOLD_MS + COUNTDOWN_MS + 2 * FRAME_MS);
  return { feed, getReady, session };
}

describe("placementOf", () => {
  it.each([
    [{ faces: 0 }, "none"],
    [{ faces: 2 }, "many"],
    [face({ width: 0.1 }), "far"],
    [face({ width: 0.9 }), "near"],
    [face({ cx: 0.7 }), "off-center"],
    [face({ cy: 0.7 }), "off-center"],
    [face(), "ok"],
  ] as const)("reads %j as %s", (reading, placement) => {
    expect(placementOf(reading)).toBe(placement);
  });
});

describe("createLivenessSession", () => {
  it("passes a person who follows every prompt", () => {
    const challenges: ChallengeKind[] = ["left", "blink", "right"];
    const { feed, getReady } = play(challenges);
    expect(getReady().phase).toBe("challenge");
    challenges.forEach((kind, i) => {
      let state = feed(face());
      for (const pose of poses[kind]) state = feed(face(pose), 200);
      expect(state.index).toBe(i + 1);
      state = feed(face(), 200);
      expect(state.phase).toBe(i === challenges.length - 1 ? "passed" : "challenge");
    });
  });

  it("fails a still photo on the first prompt, naming it", () => {
    const { feed, getReady } = play(["smile", "left", "mouth"]);
    getReady();
    const state = feed(face(), STEP_TIMEOUT_MS + 100);
    expect(state.phase).toBe("failed");
    expect(state.failure).toEqual({ reason: "timeout", challenge: "smile" });
  });

  it("does not count eyes that stay closed as a blink", () => {
    const { feed, getReady } = play(["blink", "left", "right"]);
    getReady();
    expect(feed(face({ blink: 0.9 }), 2000).index).toBe(0);
    expect(feed(face({ blink: 0.05 })).phase).toBe("reset");
  });

  it("does not count a turn to the other side", () => {
    const { feed, getReady } = play(["left", "right", "smile"]);
    getReady();
    const state = feed(face({ yaw: 0.8 }), 2000);
    expect(state.index).toBe(0);
    expect(state.phase).toBe("challenge");
  });

  it("waits for a neutral face before the next prompt", () => {
    const { feed, getReady } = play(["left", "smile", "mouth"]);
    getReady();
    expect(feed(face({ yaw: 0.3 })).phase).toBe("reset");
    expect(feed(face({ yaw: 0.3, smile: 0.8 }), 1000).index).toBe(1);
    expect(feed(face({ yaw: 0.3 })).remainingMs).toBeGreaterThan(0);
    expect(feed(face()).phase).toBe("challenge");
  });

  it("fails when the person never looks straight again", () => {
    const { feed, getReady } = play(["left", "smile", "mouth"]);
    getReady();
    feed(face({ yaw: 0.3 }));
    const state = feed(face({ yaw: 0.3 }), STEP_TIMEOUT_MS + 100);
    expect(state.phase).toBe("failed");
    expect(state.failure).toEqual({ reason: "notNeutral" });
  });

  it("starts the clock only once the face has stayed in the oval", () => {
    const { feed } = play(["left", "right", "blink"]);
    expect(feed({ faces: 0 }, 20_000)).toMatchObject({ phase: "positioning", placement: "none", remainingMs: null });
    expect(feed(face({ cx: 0.85 }), 5000).placement).toBe("off-center");
    expect(feed(face()).phase).toBe("positioning");
    const state = feed(face(), HOLD_MS + 2 * FRAME_MS);
    expect(state).toMatchObject({ phase: "countdown", countdown: 3 });
    expect(feed(face(), 1000).countdown).toBe(2);
  });

  it("goes back to positioning when the face leaves during the countdown", () => {
    const { feed } = play(["left", "right", "blink"]);
    feed(face(), HOLD_MS + 2 * FRAME_MS);
    expect(feed({ faces: 0 })).toMatchObject({ phase: "positioning", countdown: null });
  });

  it("keeps the clock running but ignores frames without a face during a prompt", () => {
    const { feed, getReady } = play(["mouth", "left", "right"]);
    getReady();
    const state = feed({ faces: 0 }, 1000);
    expect(state).toMatchObject({ phase: "challenge", index: 0 });
    expect(state.remainingMs).toBeLessThan(STEP_TIMEOUT_MS - 900);
  });

  it("fails when a second face appears", () => {
    const { feed, getReady } = play(["left", "right", "blink"]);
    getReady();
    const state = feed({ faces: 2 });
    expect(state).toMatchObject({ phase: "failed", failure: { reason: "multipleFaces" } });
  });

  it("ignores readings once it has ended", () => {
    const { feed, getReady } = play(["left", "right", "blink"]);
    getReady();
    feed({ faces: 2 });
    expect(feed(face({ yaw: 0.3 }), 500)).toMatchObject({ phase: "failed", index: 0 });
  });

  it("exposes the drawn challenges", () => {
    expect(createLivenessSession(["smile", "blink", "left"], 0).state).toMatchObject({
      phase: "positioning",
      challenges: ["smile", "blink", "left"],
      index: 0,
      failure: null,
    });
  });
});

describe("drawChallenges", () => {
  it("draws three different challenges", () => {
    const drawn = drawChallenges(() => 0.42);
    expect(drawn).toHaveLength(3);
    expect(new Set(drawn).size).toBe(3);
  });

  it("depends on the random source", () => {
    expect(drawChallenges(() => 0)).not.toEqual(drawChallenges(() => 0.99));
  });
});

describe("toFaceReading", () => {
  const points = (overrides: Record<number, { x: number; y: number }>) =>
    Array.from({ length: 478 }, (_, i) => overrides[i] ?? { x: 0.5, y: 0.5 });
  const shapes = (scores: Record<string, number>) => [{ categories: Object.entries(scores).map(([categoryName, score]) => ({ categoryName, score })) }];

  it("measures one face in the mirrored preview", () => {
    const result: LandmarkerResult = {
      faceLandmarks: [points({ 10: { x: 0.5, y: 0.2 }, 152: { x: 0.5, y: 0.6 }, 234: { x: 0.3, y: 0.4 }, 454: { x: 0.5, y: 0.4 }, 1: { x: 0.45, y: 0.4 } })],
      faceBlendshapes: shapes({ eyeBlinkLeft: 0.7, eyeBlinkRight: 0.9, mouthSmileLeft: 0.2, mouthSmileRight: 0.4, jawOpen: 0.5 }),
    };
    const reading = toFaceReading(result);
    expect(reading.faces).toBe(1);
    expect(reading.face?.cx).toBeCloseTo(0.6);
    expect(reading.face?.cy).toBeCloseTo(0.4);
    expect(reading.face?.width).toBeCloseTo(0.2);
    expect(reading.face?.yaw).toBeCloseTo(0.25);
    expect(reading.face).toMatchObject({ blink: 0.7, smile: expect.closeTo(0.3) as number, jaw: 0.5 });
  });

  it("measures position and size inside the visible part of a cropped frame", () => {
    const area = coverArea(1280, 720, 360, 400);
    const result: LandmarkerResult = {
      faceLandmarks: [points({ 234: { x: 0.4, y: 0.3 }, 454: { x: 0.6, y: 0.3 }, 10: { x: 0.5, y: 0.25 }, 152: { x: 0.5, y: 0.65 } })],
      faceBlendshapes: [],
    };
    const reading = toFaceReading(result, area);
    expect(reading.face?.cx).toBeCloseTo(0.5);
    expect(reading.face?.cy).toBeCloseTo(0.45);
    expect(reading.face?.width).toBeCloseTo(0.2 / area.width);
  });

  it("treats a missing score as zero", () => {
    const reading = toFaceReading({ faceLandmarks: [points({ 234: { x: 0.3, y: 0.4 }, 454: { x: 0.7, y: 0.4 } })], faceBlendshapes: [] });
    expect(reading.face).toMatchObject({ blink: 0, smile: 0, jaw: 0, yaw: expect.closeTo(0.5) as number });
  });

  it("reports how many faces it found when it is not exactly one", () => {
    expect(toFaceReading({ faceLandmarks: [], faceBlendshapes: [] })).toEqual({ faces: 0 });
    expect(toFaceReading({ faceLandmarks: [points({}), points({})], faceBlendshapes: [] })).toEqual({ faces: 2 });
  });
});

describe("coverArea", () => {
  it("keeps the centered part a cover-fitted box shows", () => {
    const wide = coverArea(1280, 720, 360, 400);
    expect(wide.height).toBe(1);
    expect(wide.y).toBe(0);
    expect(wide.width).toBeCloseTo((360 / 400) * (720 / 1280));
    expect(wide.x).toBeCloseTo((1 - wide.width) / 2);
    const tall = coverArea(480, 640, 400, 300);
    expect(tall).toMatchObject({ x: 0, width: 1 });
    expect(tall.height).toBeCloseTo(0.5625);
  });

  it("uses the whole frame before the video has a size", () => {
    expect(coverArea(0, 0, 360, 400)).toEqual({ x: 0, y: 0, width: 1, height: 1 });
    expect(coverArea(640, 480, 0, 0)).toEqual({ x: 0, y: 0, width: 1, height: 1 });
  });
});
