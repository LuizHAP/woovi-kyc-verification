---
description: "Task list for the Guided Liveness Challenge"
---

# Tasks: Guided Liveness Challenge

**Input**: Design documents from `/specs/002-liveness-challenge/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/liveness.md

**Tests**: REQUIRED (constitution Principle I). Each test task is written and seen failing before
the implementation task after it, and each test is proven to fail when its rule is broken on
purpose.

## Phase 1: Foundation (rules and reading)

- [x] T101 [P] [US1] [US2] src/lib/liveness.test.ts — placement (none, many, far, near, off-center,
  ok); clock starts only after 600 ms well placed; countdown 3-2-1 and back to positioning when the
  face leaves; a cooperative script passes; a still face times out naming the challenge; closed
  eyes alone are not a blink; the wrong turn does not count; the next challenge waits for a
  neutral face; `notNeutral` timeout; a second face fails; terminal phases ignore readings; the
  draw returns 3 different kinds; `toFaceReading` maps landmarks and blendshapes (mirrored center,
  yaw, blink, smile, jaw) and reports 0 or 2 faces.
- [x] T102 [US1] [US2] src/lib/liveness.ts — make T101 pass.

## Phase 2: Tracker and loop

- [x] T103 [P] [US1] [US3] src/services/face-tracker.test.ts — loads the module from the given
  URL, asks for the pinned WebAssembly path and model, GPU first then CPU, returns readings through
  `toFaceReading`, closes the landmarker; rejects when the module cannot load.
- [x] T104 [US1] [US3] src/services/face-tracker.ts and src/test/vision-module.ts (fixture module).
- [x] T105 [P] [US1] [US3] src/hooks/use-liveness.test.tsx — idle until active; loading then ready;
  one reading per animation frame feeding the session; stops on a terminal phase; `restart` draws
  a new session; `unavailable` when the tracker fails; closes the tracker on unmount.
- [x] T106 [US1] [US3] src/hooks/use-liveness.ts.

## Phase 3: User Story 1 + 2 - Guided challenge in the selfie step (P1)

- [x] T107 [P] [US1] [US2] src/components/kyc/liveness-guide.test.tsx — banner text per phase and
  placement, countdown number, yaw meter only on turn challenges, progress dots, check mark after
  a completed challenge, failure reasons, loading text, instruction mirrored in a status region,
  overlay hidden from assistive technology.
- [x] T108 [US1] [US2] src/components/kyc/liveness-guide.tsx + `liveness.*` keys in
  src/i18n/dictionaries/en.ts and pt-br.ts.
- [x] T109 [P] [US1] [US2] src/components/kyc/steps/selfie-step.test.tsx — no "Capture" button; a
  passed check shows the preview automatically; "Retake" restarts; a failed check shows
  "Try again"; the camera selfie is saved with source "camera".
- [x] T110 [US1] [US2] src/components/kyc/steps/selfie-step.tsx — wire camera, `useLiveness` and
  capture; remove manual capture.

## Phase 4: User Story 3 - Tracker unavailable (P2)

- [x] T111 [US3] src/components/kyc/steps/selfie-step.test.tsx — unavailable tracker turns the
  camera off, shows "Live check unavailable" and the upload field; upload continues with source
  "upload".
- [x] T112 [US3] src/components/kyc/steps/selfie-step.tsx — unavailable path.

## Phase 5: End to end, docs, polish

- [x] T113 [US1] [US2] [US3] e2e/fixtures/fake-vision.mjs + e2e/selfie.spec.ts + e2e/helpers.ts —
  cooperative stub passes and the flow continues; still stub fails with the reason; blocked module
  shows the upload path; the full flow uses the cooperative stub for the camera selfie.
- [x] T114 [P] src/components/kyc/liveness-guide.stories.tsx (positioning, countdown, turn
  challenge, look straight, passed, failed, loading) and add it to the `REQUIRED` list in
  src/stories.test.tsx.
- [x] T115 Update 001 docs that describe manual capture (design-system.md selfie section,
  contracts/ui-components.md SelfieStep), README (decision, results, what next) and AGENTS.md if
  a convention changed.
- [x] T116 Gates: lint, typecheck, `test:coverage` at 100%, build, e2e; mutation check of each new
  test; record results in checklists/validation.md of this feature.

## Dependencies

T101 → T102 → (T103 → T104, T105 → T106) → T107 → T108 → T109 → T110 → T111 → T112 → T113;
T114 after T108; T115 and T116 last.
