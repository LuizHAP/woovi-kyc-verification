// Stand-in for the MediaPipe Tasks Vision bundle, served by Playwright in place of the CDN file.
// The test replaces the SCRIPT placeholder: "cooperative" performs every challenge in turn, "still" is
// a photo held in front of the camera.
const SCRIPT = "__SCRIPT__";
const SETTLE_MS = 4500;
const CYCLE = [
  [{}, 400],
  [{ yaw: 0.2 }, 300],
  [{}, 400],
  [{ yaw: 0.8 }, 300],
  [{}, 400],
  [{ blink: 0.9 }, 200],
  [{}, 400],
  [{ smile: 0.8 }, 300],
  [{}, 400],
  [{ jaw: 0.7 }, 300],
];
const CYCLE_MS = CYCLE.reduce((total, [, ms]) => total + ms, 0);

function poseAt(elapsed) {
  if (SCRIPT !== "cooperative" || elapsed < SETTLE_MS) return {};
  let offset = (elapsed - SETTLE_MS) % CYCLE_MS;
  for (const [pose, ms] of CYCLE) {
    if (offset < ms) return pose;
    offset -= ms;
  }
  return {};
}

function result({ yaw = 0.5, blink = 0.05, smile = 0.02, jaw = 0.02 }) {
  const left = 0.35;
  const right = 0.65;
  const points = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.45 }));
  points[234] = { x: left, y: 0.45 };
  points[454] = { x: right, y: 0.45 };
  points[10] = { x: 0.5, y: 0.25 };
  points[152] = { x: 0.5, y: 0.65 };
  points[1] = { x: left + (1 - yaw) * (right - left), y: 0.45 };
  const scores = { eyeBlinkLeft: blink, eyeBlinkRight: blink, mouthSmileLeft: smile, mouthSmileRight: smile, jawOpen: jaw };
  return {
    faceLandmarks: [points],
    faceBlendshapes: [{ categories: Object.entries(scores).map(([categoryName, score]) => ({ categoryName, score })) }],
  };
}

export const FilesetResolver = {
  async forVisionTasks() {
    return {};
  },
};

export const FaceLandmarker = {
  async createFromOptions() {
    let start;
    return {
      detectForVideo(_video, timestamp) {
        start ??= timestamp;
        return result(poseAt(timestamp - start));
      },
      close() {},
    };
  },
};
