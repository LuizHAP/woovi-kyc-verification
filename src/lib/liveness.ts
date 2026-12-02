export const HOLD_MS = 600;
export const COUNTDOWN_MS = 3000;
export const STEP_TIMEOUT_MS = 8000;
export const YAW_LEFT = 0.35;
export const YAW_RIGHT = 0.65;
export const CHALLENGE_COUNT = 3;

export const CHALLENGE_KINDS = ["blink", "left", "right", "smile", "mouth"] as const;
export type ChallengeKind = (typeof CHALLENGE_KINDS)[number];

export interface FaceMeasures {
  cx: number;
  cy: number;
  width: number;
  yaw: number;
  blink: number;
  smile: number;
  jaw: number;
}

export interface FaceReading {
  faces: number;
  face?: FaceMeasures;
}

export type Placement = "none" | "many" | "far" | "near" | "off-center" | "ok";
export type LivenessPhase = "positioning" | "countdown" | "challenge" | "reset" | "passed" | "failed";
export type LivenessFailure = { reason: "timeout"; challenge: ChallengeKind } | { reason: "multipleFaces" } | { reason: "notNeutral" };

export interface LivenessState {
  phase: LivenessPhase;
  challenges: ChallengeKind[];
  index: number;
  placement: Placement;
  countdown: number | null;
  remainingMs: number | null;
  failure: LivenessFailure | null;
}

export interface LandmarkerResult {
  faceLandmarks: { x: number; y: number }[][];
  faceBlendshapes: { categories: { categoryName: string; score: number }[] }[];
}

export const OVAL = { centerY: 0.45, width: 0.56, height: 0.66 } as const;

export function placementOf({ faces, face }: FaceReading): Placement {
  if (faces > 1) return "many";
  if (!face) return "none";
  if (face.width < 0.25) return "far";
  if (face.width > 0.85) return "near";
  if (Math.abs(face.cx - 0.5) > 0.15 || Math.abs(face.cy - OVAL.centerY) > 0.18) return "off-center";
  return "ok";
}

function isNeutral(face: FaceMeasures) {
  return face.yaw > 0.4 && face.yaw < 0.6 && face.jaw < 0.25 && face.smile < 0.35 && face.blink < 0.4;
}

function recognizer(kind: ChallengeKind): (face: FaceMeasures) => boolean {
  let closed = false;
  switch (kind) {
    case "blink":
      return (face) => {
        if (face.blink > 0.5) closed = true;
        return closed && face.blink < 0.25;
      };
    case "left":
      return (face) => face.yaw < YAW_LEFT;
    case "right":
      return (face) => face.yaw > YAW_RIGHT;
    case "smile":
      return (face) => face.smile > 0.5;
    case "mouth":
      return (face) => face.jaw > 0.4;
  }
}

export function drawChallenges(random: () => number = Math.random, count = CHALLENGE_COUNT): ChallengeKind[] {
  const kinds: ChallengeKind[] = [...CHALLENGE_KINDS];
  for (let i = kinds.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j]!, kinds[i]!];
  }
  return kinds.slice(0, count);
}

export function createLivenessSession(challenges: ChallengeKind[], startedAt: number) {
  const recognizers = challenges.map(recognizer);
  let phase: LivenessPhase = "positioning";
  let index = 0;
  let since = startedAt;
  let deadline = 0;
  let now = startedAt;
  let placement: Placement = "none";
  let failure: LivenessFailure | null = null;

  const snapshot = (): LivenessState => ({
    phase,
    challenges: [...challenges],
    index,
    placement,
    countdown: phase === "countdown" ? Math.ceil((COUNTDOWN_MS - (now - since)) / 1000) : null,
    remainingMs: phase === "challenge" || phase === "reset" ? Math.max(0, deadline - now) : null,
    failure,
  });

  const fail = (why: LivenessFailure) => {
    phase = "failed";
    failure = why;
  };

  function update(reading: FaceReading, at: number): LivenessState {
    if (phase === "passed" || phase === "failed") return snapshot();
    now = at;
    placement = placementOf(reading);
    const face = reading.face;

    if (placement === "many") fail({ reason: "multipleFaces" });
    else if (phase === "positioning") {
      if (placement !== "ok") since = now;
      else if (now - since >= HOLD_MS) {
        phase = "countdown";
        since = now;
      }
    } else if (phase === "countdown") {
      if (placement !== "ok") {
        phase = "positioning";
        since = now;
      } else if (now - since >= COUNTDOWN_MS) {
        phase = "challenge";
        deadline = now + STEP_TIMEOUT_MS;
      }
    } else if (phase === "challenge") {
      if (face && recognizers[index]!(face)) {
        index += 1;
        phase = index === challenges.length ? "passed" : "reset";
        deadline = now + STEP_TIMEOUT_MS;
      } else if (now > deadline) fail({ reason: "timeout", challenge: challenges[index]! });
    } else if (face && placement === "ok" && isNeutral(face)) {
      phase = "challenge";
      deadline = now + STEP_TIMEOUT_MS;
    } else if (now > deadline) fail({ reason: "notNeutral" });

    return snapshot();
  }

  return {
    update,
    get state() {
      return snapshot();
    },
  };
}

export interface VisibleArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

const FULL_FRAME: VisibleArea = { x: 0, y: 0, width: 1, height: 1 };

export function coverArea(frameWidth: number, frameHeight: number, boxWidth: number, boxHeight: number): VisibleArea {
  if (!frameWidth || !frameHeight || !boxWidth || !boxHeight) return FULL_FRAME;
  const scale = Math.max(boxWidth / frameWidth, boxHeight / frameHeight);
  const width = boxWidth / scale / frameWidth;
  const height = boxHeight / scale / frameHeight;
  return { x: (1 - width) / 2, y: (1 - height) / 2, width, height };
}

export function toFaceReading(result: LandmarkerResult, area: VisibleArea = FULL_FRAME): FaceReading {
  const faces = result.faceLandmarks.length;
  const points = result.faceLandmarks[0];
  if (faces !== 1 || !points) return { faces };
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const score = (name: string) => result.faceBlendshapes[0]?.categories.find((c) => c.categoryName === name)?.score ?? 0;
  const cheeks = [points[234]!.x, points[454]!.x];
  const left = Math.min(...cheeks);
  const right = Math.max(...cheeks);
  // Landmarks are in camera coordinates; the preview is mirrored and cropped to its box, so positions are
  // flipped and rescaled to the visible area the oval is drawn on.
  return {
    faces,
    face: {
      cx: (1 - (minX + maxX) / 2 - area.x) / area.width,
      cy: ((Math.min(...ys) + Math.max(...ys)) / 2 - area.y) / area.height,
      width: (maxX - minX) / area.width,
      yaw: 1 - (points[1]!.x - left) / (right - left),
      blink: Math.min(score("eyeBlinkLeft"), score("eyeBlinkRight")),
      smile: (score("mouthSmileLeft") + score("mouthSmileRight")) / 2,
      jaw: score("jawOpen"),
    },
  };
}
