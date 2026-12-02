# Implementation Plan: Guided Liveness Challenge

**Branch**: `002-liveness-challenge` | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-liveness-challenge/spec.md`

## Summary

The camera path of the selfie step gains an active liveness check. A pure state machine in
`src/lib/liveness.ts` turns per-frame face readings into phases (positioning, countdown, challenge,
look straight, passed, failed). A service in `src/services/face-tracker.ts` loads MediaPipe Face
Landmarker at runtime from a pinned CDN URL and maps its output to a `FaceReading`. A generic hook,
`useLiveness`, runs the frame loop, owns the session and exposes its state. `LivenessGuide`
(`src/components/kyc`) draws the overlay from that state, and `SelfieStep` swaps the manual
"Capture" button for the challenge: passing captures the photo, failing offers "Try again", and a
tracker that cannot load sends the person to the upload path. Everything runs in the browser; no
frame leaves the device.

## Technical Context

**Language/Version**: TypeScript 7.0.2, as in 001.

**Primary Dependencies**: no new npm dependency. MediaPipe Tasks Vision 1.2.3
(`vision_bundle.mjs`, its WebAssembly files) and the Face Landmarker model (`float16/1`) are
loaded at runtime from pinned URLs (research L1, L2).

**Storage**: none. Frames and readings stay in memory; nothing is added to the draft.

**Testing**: Vitest + RTL for the state machine, the face reading mapping, the service, the hook,
the guide and the selfie step; Playwright with the Chromium fake camera and a routed stub of the
vision module for the end-to-end paths (research L5).

**Target Platform**: evergreen browsers with WebAssembly and WebGL; CPU fallback when WebGL is
missing.

**Project Type**: web application (single Next.js app), as in 001.

**Performance Goals**: face reading at the video frame rate on a laptop; the overlay never blocks
input. The tracker (~4 MB model + ~10 MB runtime) is fetched only after "Enable camera".

**Constraints**: frames never leave the device (constitution VII); 100% coverage gate (research
L6); tokens only for colors (constitution III); WCAG 2.2 AA.

**Scale/Scope**: one step changed, 4 new source modules, 1 new component with stories.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|-----------|------|--------|
| I. Test-first | Every task in tasks.md has its test task first; tests proven to fail by mutation | Pass |
| II. Componentization | Pure rules in `src/lib`, loader in `src/services`, loop in `src/hooks`, overlay in `src/components/kyc`; import matrix respected | Pass |
| III. Theme | Overlay colors from `success`, `warning`, `foreground` tokens; translucent black scrims use Tailwind's `black/NN`, no hex literal | Pass |
| IV. Accessibility | Instructions in a polite live region, overlay `aria-hidden`, 44 px buttons, reduced motion respected | Pass |
| V. Responsive | Overlay sized in percentages of the video, text scales with container width; checked at 320 px | Pass |
| VI. Stack | No new npm dependency; runtime module pinned to an exact version (research L1) | Pass |
| VII. Privacy | Frames processed in memory only; selfie not added to the draft | Pass |

Post-design re-check: still passing. The runtime CDN download is a deliberate trade-off recorded in
research L1; it sends no personal data.

## Project Structure

### Documentation (this feature)

```text
specs/002-liveness-challenge/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/liveness.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
src/lib/liveness.ts                       state machine, placement, challenge draw, reading mapping
src/services/face-tracker.ts              runtime loader for Face Landmarker → FaceTracker
src/hooks/use-liveness.ts                 frame loop + session lifecycle (generic, no KYC state)
src/components/kyc/liveness-guide.tsx     overlay + announcements
src/components/kyc/steps/selfie-step.tsx  wires camera, liveness and capture
src/i18n/dictionaries/{en,pt-br}.ts       liveness.* copy
src/test/face-tracker.ts                  scripted tracker for unit tests
e2e/fixtures/fake-vision.mjs              stub of the vision module for Playwright
e2e/selfie.spec.ts, e2e/helpers.ts        challenge pass, still photo, tracker unavailable
```

**Structure Decision**: the 001 layout and import matrix are kept. The face tracker is a service
because it is the only module that talks to the outside (a download); the hook may import it, the
step may only import its types.

## Complexity Tracking

No violations.
