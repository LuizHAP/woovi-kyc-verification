# Research: Guided Liveness Challenge

## L1. Face tracking engine

- **Decision**: MediaPipe Face Landmarker (Tasks Vision 1.2.3), imported at runtime from
  `cdn.jsdelivr.net` with an exact version; WebAssembly files from the same pinned package; model
  `face_landmarker/float16/1` from Google's model storage.
- **Rationale**: 478 face landmarks plus 52 blendshape scores (eye blink, smile, jaw open) per
  frame, on the device, with a GPU delegate and a CPU fallback. Loading it at runtime keeps ~10 MB
  of WebAssembly out of the app bundle, downloads it only when the camera is turned on, and gives
  the end-to-end tests a seam (L5). No npm dependency is added; the few types used are declared
  locally.
- **Alternatives considered**: `@vladmandic/human` (heavier, its anti-spoof models are not needed
  for an active challenge); TensorFlow.js face-landmarks-detection (more code for the same
  output); the Shape Detection API `FaceDetector` (not available in most browsers, no blendshapes);
  hand-written heuristics on raw pixels (fragile with light, glasses and beards; discussed with
  the owner and rejected); a vendor SDK (needs an account and a backend, out of scope).
- **Trade-off**: offline, the tracker cannot load and the upload path applies (FR-111). Precaching
  ~14 MB in the service worker was rejected for a demo.

## L2. Turning landmarks into a reading

- **Decision**: `FaceReading = { faces, cx, cy, width, yaw, blink, smile, jaw }`.
  - Box from the min/max of all landmarks; `cx` is mirrored (`1 - x`) to match the preview.
  - `yaw` is where the nose tip (landmark 1) sits between the cheek edges (234, 454), mirrored, so
    0 is the person's left and 1 their right as seen on screen; 0.5 is straight.
  - `blink = min(eyeBlinkLeft, eyeBlinkRight)`, `smile = mean(mouthSmileLeft, mouthSmileRight)`,
    `jaw = jawOpen`.
- **Rationale**: a ratio needs no camera calibration and is stable across distances; blendshapes
  already normalize expressions to 0..1.

## L3. Thresholds

| Rule | Value | Why |
|------|-------|-----|
| Placement | one face, `\|cx-0.5\| ≤ 0.15`, `\|cy-0.45\| ≤ 0.18`, `0.25 ≤ width ≤ 0.85` of the visible box | Oval drawn at 56% × 66% of the 9:10 preview, centered at 45% height |
| Hold before countdown | 600 ms | Avoids starting on a face passing through |
| Countdown | 3 s | Time to read the first instruction |
| Per challenge | 8 s | Tried by hand in the prototype; generous for a first attempt |
| Turn left / right | `yaw < 0.35` / `yaw > 0.65` | Clear turn, no need to leave the frame |
| Blink | closed `> 0.5`, then open `< 0.25` | Closing and reopening; held-closed eyes never pass |
| Smile / mouth | `smile > 0.5` / `jaw > 0.4` | Visible but not exaggerated |
| Neutral (look straight) | `0.4 < yaw < 0.6`, `jaw < 0.25`, `smile < 0.35`, `blink < 0.4` | Separates challenges so one pose cannot satisfy two |

These were tried with a prototype on a laptop camera (owner's test) and are expected to need
tuning on real devices.

## L3b. Cropped preview

- **Decision**: readings are expressed in the visible part of the frame (`coverArea`), not the
  whole camera frame.
- **Rationale**: the selfie preview is a 9:10 box with `object-fit: cover`. A 16:9 webcam shows only
  about half of its width there, so a face filling the oval would measure ~0.2 of the frame and
  read as "too far". Converting to the visible area keeps the oval, the thresholds and what the
  person sees in agreement on any camera shape.
- **Found by**: the prototype used a 4:3 uncropped preview; moving the overlay into the step
  exposed the mismatch.

## L4. Where the logic lives

- **Decision**: the session is a pure function of `(reading, time)` in `src/lib/liveness.ts`,
  with `random` injected for the draw. The hook only feeds it frames from `requestAnimationFrame`.
- **Rationale**: every rule in the spec is testable with scripted readings, without a camera or
  timers (prototype tests carried over).

## L5. Testing the camera path end to end

- **Decision**: Playwright routes the pinned `vision_bundle.mjs` URL to
  `e2e/fixtures/fake-vision.mjs`, a stub with the same exports that returns scripted landmarks:
  a "cooperative" script cycles through every pose with neutral frames in between (passes any
  draw within 8 s), a "still" script returns one neutral face (must fail). A 404 route proves the
  unavailable path. The Chromium fake camera supplies the video element.
- **Rationale**: real face images are not committed, and the real model would make the test slow
  and flaky; the stub tests our integration, the unit tests cover the rules.
- **Alternatives considered**: a test-only global hook in production code (rejected: test seams in
  production); a recorded face video (personal data in the repo).

## L6. Coverage of the runtime import

- **Decision**: the service takes the module URL as a parameter defaulting to the pinned URL; unit
  tests load a fixture module from `src/test` through it, so the real `import()` line runs.
- **Rationale**: keeps the 100% gate without coverage pragmas.

## L7. Interaction with 001

- Manual "Capture" is removed from the camera path (spec "Relation to 001").
- `SelfieValues.source` stays `camera | upload`; a camera selfie now implies a passed check.
- The camera still stops on leaving the step or confirming the photo (001 FR-053); the tracker is
  closed with it.
