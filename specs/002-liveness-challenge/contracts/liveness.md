# Contract: Liveness modules

## `src/lib/liveness.ts`

```ts
export type ChallengeKind = "blink" | "left" | "right" | "smile" | "mouth";
export interface FaceMeasures { cx: number; cy: number; width: number; yaw: number; blink: number; smile: number; jaw: number }
export interface FaceReading { faces: number; face?: FaceMeasures }   // face only when exactly one
export type Placement = "none" | "many" | "far" | "near" | "off-center" | "ok";
export type LivenessPhase = "positioning" | "countdown" | "challenge" | "reset" | "passed" | "failed";
export type LivenessFailure = { reason: "timeout"; challenge: ChallengeKind } | { reason: "multipleFaces" } | { reason: "notNeutral" };
export interface LivenessState { phase; challenges; index; placement; countdown; remainingMs; failure }

export const CHALLENGE_KINDS: readonly ChallengeKind[];
export const STEP_TIMEOUT_MS = 8000;           // plus HOLD_MS, COUNTDOWN_MS, YAW_LEFT, YAW_RIGHT
export const OVAL: { centerY: 0.45; width: 0.56; height: 0.66 };   // shares of the visible video box
export function placementOf(reading: FaceReading): Placement;
export function drawChallenges(random?: () => number, count?: number): ChallengeKind[];
export function createLivenessSession(challenges: ChallengeKind[], startedAt: number): {
  update(reading: FaceReading, now: number): LivenessState;
  readonly state: LivenessState;
};
export function coverArea(frameW: number, frameH: number, boxW: number, boxH: number): VisibleArea;   // part of the frame an object-cover box shows
export function toFaceReading(result: LandmarkerResult, area?: VisibleArea): FaceReading;   // MediaPipe-shaped input, positions relative to the visible area
```

## `src/services/face-tracker.ts`

```ts
export const VISION_MODULE_URL: string;   // pinned tasks-vision 1.2.3 bundle
export interface FaceTracker { read(video: HTMLVideoElement, timestamp: number): FaceReading; close(): void }
export function loadFaceTracker(moduleUrl?: string): Promise<FaceTracker>;   // rejects when it cannot load
```

GPU delegate first, CPU on failure. `numFaces: 2` so a second face can be seen.

## `src/hooks/use-liveness.ts`

```ts
export type TrackerStatus = "idle" | "loading" | "ready" | "unavailable";
export function useLiveness(options: { video: HTMLVideoElement | null; active: boolean; onPassed: () => void; random?: () => number }): {
  status: TrackerStatus;
  state: LivenessState | null;   // null until the tracker is ready
  reading: FaceReading | null;
  restart(): void;               // new random session
};   // onPassed is called once per passed session; deactivating clears state and reading
```

Loads the tracker the first time `active` is true, runs one read per animation frame while
`active` and the session is not terminal, closes the tracker on unmount.

## `src/components/kyc/liveness-guide.tsx`

```ts
export function LivenessGuide(props: { status: TrackerStatus; state: LivenessState | null; reading: FaceReading | null }): JSX.Element;
```

Absolutely positioned over the video. Draws the oval (default / `warning` / `success`), the banner
(icon + instruction), the countdown, the check mark on each completed challenge, the yaw meter
during turn challenges, the progress dots and the time bar. The overlay is `aria-hidden`; the
current instruction is mirrored into a visually hidden `role="status"` element.

## Copy (`liveness.*`, en and pt-br)

`loading`, `placement.{none,far,near,offCenter,ok}`, `getReady`, `challenges.{blink,left,right,smile,mouth}`,
`lookStraight`, `passed`, `failure.{timeout,multipleFaces,notNeutral}`, `tryAgain`,
`unavailable.{title,body}`, `progress` ("Challenge {current} of {total}").
