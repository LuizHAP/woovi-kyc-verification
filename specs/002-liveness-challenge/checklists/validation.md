# Validation: Guided Liveness Challenge

**Date**: 2026-12-02 · **Branch**: `002-liveness-challenge` · Next.js 16.4.6, React 19.3.1, TypeScript 7.0.2,
MediaPipe Tasks Vision 1.2.3 (runtime, from jsDelivr)

## Gates

| Gate | Command | Result |
|------|---------|--------|
| Lint (incl. import boundaries) | `npm run lint` | no errors; the same single jsx-a11y warning as 001 (`file-upload.tsx`, unchanged) |
| Types | `npm run typecheck` | clean |
| Unit + component | `npm run test:coverage` | 59 files, 464 tests passing (includes 72 Storybook stories rendered with axe) |
| Coverage (100%, enforced) | same | statements 100% (1043/1043), branches 100% (655/655), functions 100% (305/305), lines 100% (881/881) |
| Build | `npm run build` | `/` prerendered as static |
| Storybook build | `npm run build-storybook` | 91 entries (20 Docs pages), including the 8 `KYC/Liveness guide` stories |
| E2E | `npm run test:e2e` | 33 passed, 15 skipped (the four selfie specs and the rest of 001's Chromium-only specs on WebKit) |
| axe (WCAG 2.2 AA tags) | `e2e/selfie.spec.ts`, `e2e/full-flow.spec.ts` | no serious/critical violations with the overlay on screen during a challenge |
| Console | `e2e/full-flow.spec.ts` | no errors or warnings across the full flow, camera selfie through the live check |

## Mutation check

Each rule below was broken on purpose and the named suite was run; every mutant was killed
(the suite failed). 22 mutants, 0 survivors.

| Rule broken | Killed by |
|-------------|-----------|
| Blink needs closed then open; next challenge waits for a neutral face; hold restarts off the oval; turn direction; second face fails; mirrored center; object-cover crop (max → min); countdown falls back to positioning | `src/lib/liveness.test.ts` |
| Asks for two faces; GPU → CPU fallback; visible area passed to the reading | `src/services/face-tracker.test.ts` |
| Reports a pass; strictly increasing timestamps; closes the tracker on unmount; closes a tracker that loads after deactivation; clears state on deactivation | `src/hooks/use-liveness.test.tsx` |
| Overlay hidden from assistive technology; announcement includes progress; countdown numbers not announced | `src/components/kyc/liveness-guide.test.tsx` |
| Check inactive while reviewing a capture; camera turned off when the tracker is unavailable; "Try again" only after a failure | `src/components/kyc/steps/selfie-step.test.tsx` |

## Quickstart scenarios

| # | Evidence | Result |
|---|----------|--------|
| L1 Cooperative person passes | E2E `selfie.spec.ts` "takes the selfie once a live person completes the challenges" (scripted face stub); `liveness.test.ts` cooperative script | pass with the stub; a live run with a real face is left to manual testing |
| L2 Still photo fails | E2E "does not take a selfie from a still photo" (stub). With the real model on the production build, Chromium's fake camera fed a still video of a face: face found, oval green, countdown, then "Time ran out on: Blink", no preview | pass |
| L3 Retake | `selfie-step.test.tsx` "takes the photo when the live check passes, then retakes and confirms it"; with the stub on the production build in Português, "Tirar outra" brought back "Coloque o rosto dentro do oval" | pass |
| L4 Second face | `liveness.test.ts` "fails when a second face appears"; `liveness-guide.test.tsx` reason text | pass (unit level; no two-face video source for the browser run) |
| L5 Tracker unavailable | E2E "offers an upload when the live check cannot load" (module request aborted); same with every `cdn.jsdelivr.net` request blocked on the production build | pass |
| L6 Screen reader | `liveness-guide.test.tsx`: overlay `aria-hidden`, one status region with the instruction and progress, countdown numbers not announced | pass in tests; not run with VoiceOver |
| L7 Reduced motion | Production build with `prefers-reduced-motion: reduce`: no element in the overlay has an animation or a transition longer than 10 ms | pass |
| L8 Portuguese | Production build in Português: "Desafio 1 de 3", "Sorria", "Coloque o rosto dentro do oval"; the type makes a missing `liveness.*` key a compile error | pass |
| L9 Automated | Gates above | pass |

## Real model check (production build, Chromium)

- The bundle, WebAssembly runtime and face model loaded from the pinned URLs on first use; with an
  empty cache the countdown started about 11.5 s after "Enable camera".
- A camera feed without a face stays on "Place your face inside the oval" and never starts the
  countdown.
- The service worker only handles same-origin requests and the only Content-Security-Policy header
  is on `/sw.js`, so neither blocks the CDN.
