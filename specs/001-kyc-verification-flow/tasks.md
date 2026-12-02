---
description: "Task list for the KYC Verification Flow"
---

# Tasks: KYC Verification Flow

**Input**: Design documents from `/specs/001-kyc-verification-flow/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, design-system.md

**Tests**: REQUIRED. The constitution (Principle I) makes TDD non-negotiable: every test task is
written and seen failing before the implementation task that follows it.

**Organization**: grouped by user story; each story is independently testable.

## As built: path changes

The task lines below keep their original wording. The code follows the conventions in AGENTS.md,
which changed some paths:

- Files are kebab-case: `useCamera.ts` → `src/hooks/use-camera.ts`, `I18nProvider.tsx` →
  `src/i18n/i18n-provider.tsx`, `KycFlowProvider.tsx` → `src/components/kyc/kyc-flow-provider.tsx`.
- Steps live in `src/components/kyc/steps/` (one file per step) and shared step fields in
  `src/components/kyc/fields/` (`country-field.tsx`, `phone-field.tsx`); the generic searchable
  select is `src/components/ui/combobox.tsx`.
- Hooks that read the KYC flow state live next to it in `src/components/kyc/`
  (`use-multi-step-form.ts`, `use-draft-persistence.ts`, `use-report-pending.ts`), because
  `src/hooks` may not import KYC code. The submission hook is `src/hooks/use-submit-verification.ts`.
- Step heading focus and the step announcement moved from `StepShell` to `KycFlow` (T017/T018):
  each step remounts its shell, so only the always-mounted flow sees a step change.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: user story label (US1…US7)
- Unit/component tests are colocated: `foo.ts` → `foo.test.ts`

---

## Phase 1: Setup (Shared Infrastructure)

- [x] T001 Scaffold Next.js 16.4.6 with `create-next-app@16.4.6 --ts --tailwind --eslint --app --src-dir --import-alias "@/*"` and merge it into the repository root (package.json, tsconfig.json, next.config.ts, eslint.config.mjs, src/app/*, public/, AGENTS.md)
- [x] T002 Pin the TypeScript split from research R2 in package.json (`typescript` → `npm:@typescript/typescript6@6.0.2`, `@typescript/native` → `npm:typescript@7.0.2`), ESLint 9.39.5, React 19.3.1, @types/node 22, and add scripts `typecheck`, `test`, `test:watch`, `test:coverage`, `test:e2e`
- [x] T003 Initialize shadcn/ui (`npx shadcn@4.23.1 init`) and add button, input, label, select, checkbox, radio-group, card, dialog, alert-dialog, alert, progress, popover, command, badge, separator into src/components/ui
- [x] T004 [P] Configure Vitest 5 + jsdom + RTL + jest-dom + coverage thresholds (80% on src/lib, src/hooks, src/components/kyc) in vitest.config.ts and src/test/setup.ts
- [x] T005 [P] Configure Playwright (desktop Chromium with fake media stream + mobile WebKit 390 px, webServer on `next start`) in playwright.config.ts with a smoke spec e2e/smoke.spec.ts
- [x] T006 [P] Add runtime deps: react-hook-form, zod, @hookform/resolvers, next-themes, libphonenumber-js; dev: @axe-core/playwright
- [x] T007 Write the smoke test first (e2e/smoke.spec.ts: `/` shows the "Verify your identity" heading), see it fail, then replace the scaffold page in src/app/page.tsx

**Checkpoint**: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` green on the empty shell.

---

## Phase 2: Foundational (Blocking Prerequisites)

- [x] T008 Paste the design-system CSS block from design-system.md into src/app/globals.css (tokens, `.dark`, `@theme inline`, success/warning/info) and load the design-system font in src/app/layout.tsx
- [x] T009 [P] Test: src/i18n/i18n.test.tsx — `t()` returns English by default, interpolates params, switches to pt-BR, persists to `kyc-locale`, updates `<html lang>`
- [x] T010 Implement src/i18n/{dictionaries/en.ts,dictionaries/pt-BR.ts,I18nProvider.tsx,useTranslation.ts} (pt-BR typed against the en key set)
- [x] T011 [P] Test: src/components/kyc/flow-reducer.test.ts — every transition in data-model.md (NEXT, BACK, GO_TO_STEP guard, EDIT_FROM_REVIEW + NEXT returns to 4, CLEAR_STEP, RESET, SUBMIT_* and duplicate SUBMIT_START ignored)
- [x] T012 Implement src/components/kyc/flow-reducer.ts and src/components/kyc/KycFlowProvider.tsx + src/hooks/useMultiStepForm.ts
- [x] T013 [P] Test: src/components/ui/form-field.test.tsx — label association, `aria-describedby` with description + error, `aria-invalid`, error with `role="alert"`
- [x] T014 Implement src/components/ui/form-field.tsx
- [x] T015 [P] Test: src/components/ui/stepper.test.tsx — compact "Step 2 of 5" + progressbar value; full list with `aria-current="step"`; only reachable steps are buttons and call `onStepClick`
- [x] T016 Implement src/components/ui/stepper.tsx
- [x] T017 [P] Test: src/components/kyc/step-shell.test.tsx — heading receives focus on mount and on step change; polite live region announces "Step N of 5: <title>"
- [x] T018 Implement src/hooks/useStepFocus.ts and src/components/kyc/step-shell.tsx
- [x] T019 Implement src/app/providers.tsx (ThemeProvider from next-themes + I18nProvider), src/components/layout/app-header.tsx shell, src/test/render.tsx (`renderWithProviders`) and src/app/error.tsx (FR-086) with its test src/app/error.test.tsx written first

**Checkpoint**: providers, reducer, FormField, Stepper and StepShell are tested; stories can start.

---

## Phase 3: User Story 1 - Personal information and navigation (P1) 🎯 MVP

**Goal**: step 1 with all validations, async email check, progress and Back/Continue.

**Independent Test**: quickstart Q1–Q4.

### Tests (write first, see them fail)

- [x] T020 [P] [US1] src/lib/validation/age.test.ts — 18 today accepted, 17y364d rejected, 29 Feb rule, future date and < 1900 invalid
- [x] T021 [P] [US1] src/lib/validation/phone.test.ts — BR valid mobile/landline, invalid DDD, US number, > 15 digits rejected; src/lib/format/phone.test.ts — as-you-type `(11) 91234-5678`
- [x] T022 [P] [US1] src/lib/validation/personal-info.test.ts — schema error keys for each field (data-model.md table)
- [x] T023 [P] [US1] src/services/email-availability.test.ts — contract table in contracts/services.md, abort rejects with AbortError
- [x] T024 [P] [US1] src/hooks/useDebouncedValue.test.ts and src/hooks/useEmailAvailability.test.ts (fake timers: one call per 500 ms pause, stale request aborted, `error` state)
- [x] T025 [P] [US1] src/lib/countries.test.ts — Brazil first, localized names in en and pt-BR, search matches accents-insensitively
- [x] T026 [US1] src/components/kyc/personal-info-step.test.tsx — US1 scenarios 1–5 through the UI (errors on Continue, focus first invalid, underage message, "checking" then "already registered", valid submit calls `saveStep` + `next`)
- [x] T027 [US1] src/components/kyc/kyc-flow.test.tsx — Back from step 2 keeps step 1 values (US1-6)

### Implementation

- [x] T028 [P] [US1] src/lib/validation/age.ts
- [x] T029 [P] [US1] src/lib/validation/phone.ts and src/lib/format/phone.ts
- [x] T030 [P] [US1] src/lib/countries.ts
- [x] T031 [P] [US1] src/services/email-availability.ts
- [x] T032 [US1] src/lib/validation/personal-info.ts (Zod schema)
- [x] T033 [US1] src/hooks/useDebouncedValue.ts and src/hooks/useEmailAvailability.ts
- [x] T034 [P] [US1] src/components/ui/country-combobox.tsx and src/components/ui/phone-input.tsx
- [x] T035 [US1] src/components/kyc/personal-info-step.tsx
- [x] T036 [US1] src/components/kyc/kyc-flow.tsx wiring Stepper + StepShell + steps; src/app/page.tsx renders it
- [x] T037 [US1] Q1–Q4 in the browser: covered by e2e/full-flow.spec.ts ("blocks moving on with invalid fields", happy path)

**Checkpoint**: US1 works and is demoable on its own.

---

## Phase 4: User Story 2 - Address and proof of address (P1)

**Independent Test**: quickstart Q5–Q6.

### Tests

- [x] T038 [P] [US2] src/lib/validation/file.test.ts — signature detection for PDF/PNG/JPEG, renamed text file rejected, size limit boundary (5 MB accepted, 5 MB + 1 rejected)
- [x] T039 [P] [US2] src/lib/validation/postal-code.test.ts and src/lib/format/cep.test.ts — CEP mask and rules, non-BR rules
- [x] T040 [P] [US2] src/lib/validation/address.test.ts — `addressSchema("BR")` vs `addressSchema("US")`, UF list, error keys
- [x] T041 [P] [US2] src/hooks/useFileUpload.test.tsx — picker selection, drag enter/leave state, multi-file drop keeps first + notice, object URL revoked on remove/unmount
- [x] T042 [US2] src/components/ui/file-upload.test.tsx — US2 scenarios 1–4 (preview, size error, type error, drop highlight)
- [x] T043 [US2] src/components/kyc/address-step.test.tsx — UF select for BR, free text otherwise, CEP mask, required proof

### Implementation

- [x] T044 [P] [US2] src/lib/validation/file.ts and src/lib/format/file-size.ts
- [x] T045 [P] [US2] src/lib/validation/postal-code.ts, src/lib/format/cep.ts, src/lib/brazil-states.ts
- [x] T046 [US2] src/lib/validation/address.ts
- [x] T047 [US2] src/hooks/useFileUpload.ts
- [x] T048 [US2] src/components/ui/file-upload.tsx
- [x] T049 [US2] src/components/kyc/address-step.tsx and wire into kyc-flow.tsx
- [x] T050 [US2] Q5–Q6 in the browser: covered by e2e/full-flow.spec.ts and e2e/draft.spec.ts; files are generated in memory by e2e/helpers.ts `fakeFile` instead of fixture files

---

## Phase 5: User Story 3 - Identity document (P1)

**Independent Test**: quickstart Q7.

### Tests

- [x] T051 [P] [US3] src/lib/validation/cpf.test.ts and src/lib/format/cpf.test.ts — valid/invalid check digits, repeated digits, mask, review masking `***.982.247-**`
- [x] T052 [P] [US3] src/lib/validation/identity.test.ts — per-type document number rules, back side required only for RG/CNH
- [x] T053 [US3] src/components/kyc/identity-step.test.tsx — US3 scenarios 1–5 (conditional back upload, CPF errors, mask, back dropped on Passport)

### Implementation

- [x] T054 [P] [US3] src/lib/validation/cpf.ts and src/lib/format/cpf.ts
- [x] T055 [US3] src/lib/validation/identity.ts
- [x] T056 [US3] src/components/kyc/identity-step.tsx and wire into kyc-flow.tsx

---

## Phase 6: User Story 4 - Live selfie (P2)

Built before US5 because the review renders the selfie; US5 tests use fixtures and do not depend
on this phase.

**Independent Test**: quickstart Q8.

### Tests

- [x] T057 [P] [US4] src/hooks/useCamera.test.tsx — mocked `getUserMedia`: live, NotAllowedError → denied, NotFoundError → unavailable, NotReadableError → busy, tracks stopped on stop/unmount
- [x] T058 [US4] src/components/kyc/selfie-step.test.tsx — US4 scenarios 1–5 (instructions first, capture/retake/use, denied fallback upload, camera stopped on leave, required selfie)

### Implementation

- [x] T059 [US4] src/hooks/useCamera.ts
- [x] T060 [US4] src/components/kyc/selfie-step.tsx (+ framing guide overlay) and wire into kyc-flow.tsx
- [x] T061 [US4] e2e/selfie.spec.ts — fake camera capture on Chromium, denied permission fallback

---

## Phase 7: User Story 5 - Review, edit and submit (P1)

**Independent Test**: quickstart Q9–Q10.

### Tests

- [x] T062 [P] [US5] src/services/verification.test.ts — contract table, reference format, failure trigger, metadata-only payload
- [x] T063 [US5] src/components/kyc/review-step.test.tsx — summary with masked CPF/document number, Edit → step → "Save and return to review", terms required, loading + no double submit, failure + Try again keeps data
- [x] T064 [US5] src/components/kyc/success-screen.test.tsx — reference number shown, "Start a new verification" resets

### Implementation

- [x] T065 [P] [US5] src/services/verification.ts and src/lib/format/mask.ts
- [x] T066 [US5] src/components/kyc/review-step.tsx and src/components/kyc/terms-dialog.tsx
- [x] T067 [US5] src/components/kyc/success-screen.tsx and wire submission into kyc-flow.tsx
- [x] T068 [US5] e2e/full-flow.spec.ts — complete happy path desktop + mobile, failure path, axe scan on every step (no serious/critical violations)

**Checkpoint**: P1 stories complete; the flow submits end to end.

---

## Phase 8: User Story 6 - Draft and start over (P2)

**Independent Test**: quickstart Q11.

### Tests

- [x] T069 [P] [US6] src/lib/draft.test.ts — serialize excludes files/selfie/terms; parse rejects bad version/corrupt JSON and deletes key; storage exceptions swallowed
- [x] T070 [US6] src/hooks/useDraftPersistence.test.tsx — debounced save, restore on mount, steps missing files not completed, discard, cleared after submit
- [x] T071 [US6] src/components/kyc/flow-actions.test.tsx — "Clear step" and "Start over" confirm/cancel via ConfirmDialog; "Draft restored" banner with "Discard draft"

### Implementation

- [x] T072 [P] [US6] src/lib/draft.ts
- [x] T073 [US6] src/hooks/useDraftPersistence.ts (steps report live values through the provider)
- [x] T074 [US6] src/components/ui/confirm-dialog.tsx, src/components/kyc/flow-actions.tsx, src/components/kyc/draft-banner.tsx
- [x] T075 [US6] e2e/draft.spec.ts — reload restores step 1 values, files not restored

---

## Phase 9: User Story 7 - Theme and language (P3)

**Independent Test**: quickstart Q12.

### Tests

- [x] T076 [P] [US7] src/components/layout/theme-toggle.test.tsx — accessible name reflects next state, toggles class on `<html>`
- [x] T077 [P] [US7] src/components/layout/language-switcher.test.tsx — switching updates visible labels and existing validation errors

### Implementation

- [x] T078 [US7] src/components/layout/theme-toggle.tsx and src/components/layout/language-switcher.tsx in app-header.tsx
- [x] T079 [US7] e2e/preferences.spec.ts — dark scheme emulation, persistence after reload

---

## Phase 10: Polish & Cross-Cutting Concerns

- [x] T080 [P] Responsive pass at 320/768/1024/1440/1920 px with Playwright screenshots in e2e/responsive.spec.ts (no horizontal overflow assertion) and compare against the design artifact
- [x] T081 [P] Motion: step transition and dropzone/alert entrances ≤ 250 ms with `motion-safe:`; verify reduced motion
- [x] T082 [P] README.md: setup, scripts, approach and decisions, libraries and why, time spent, challenges, improvements; links to specs/ (component API, theme guide, validation rules)
- [x] T083 Zero console errors/warnings: Playwright listener in the full-flow spec fails on `console.error`/`console.warn`
- [x] T084 Run all gates (lint, typecheck, coverage ≥ 80%, build, e2e) and quickstart Q1–Q15; record results in specs/001-kyc-verification-flow/checklists/validation.md
- [x] T085 Lighthouse accessibility ≥ 90 on `/` (production build), recorded in validation.md

---

## Phase 11: User Story 8 - Installable app and offline reopen (P3)

**Independent Test**: quickstart Q16.

### Tests

- [x] T086 [P] [US8] src/app/manifest.test.ts — name, short name, start URL `/`, standalone display, token colors, 192/512 icons with a maskable one
- [x] T087 [P] [US8] src/hooks/use-service-worker.test.ts — registers `/sw.js` only when enabled and supported, never throws when registration fails
- [x] T088 [P] [US8] src/test/service-worker.test.ts — `public/sw.js` handlers: network-first navigation with cache fallback, cache-first `/_next/static`, ignores non-GET and cross-origin requests, deletes old caches on activate

### Implementation

- [x] T089 [US8] public/icons/ (192, 512, maskable 512) and src/app/apple-icon.png generated from the app mark; src/app/manifest.ts
- [x] T090 [US8] public/sw.js, src/hooks/use-service-worker.ts, src/components/layout/service-worker.tsx in layout.tsx; `sw.js` headers in next.config.ts
- [x] T091 [US8] e2e/pwa.spec.ts — manifest linked and valid, icons served, worker active, reload offline shows step 1 (Chromium)

---

## Phase 12: Component documentation (Storybook)

### Tests

- [x] T092 src/stories.test.tsx — loads every `*.stories.tsx`, renders each story, runs axe-core; fails when a required component has no stories

### Implementation

- [x] T093 .storybook/main.ts and preview.tsx: nextjs-vite framework, Tailwind Vite plugin, globals.css, theme and locale toolbar, autodocs; `storybook` and `build-storybook` scripts; ESLint boundaries for stories
- [x] T094 [P] Stories for UI components: Button, Input, FormField, FileUpload, Stepper, Combobox, ConfirmDialog, Alert, Checkbox, RadioGroup, ObjectUrlImage
- [x] T095 [P] Stories for KYC parts: each step inside a flow decorator, SuccessScreen, DraftBanner, FlowActions
- [x] T096 Deploy the static Storybook to Vercel; link it from README.md; record gates in checklists/validation.md

---

## Dependencies & Execution Order

- Setup (T001–T007) → Foundational (T008–T019) → stories.
- US1 → US2 → US3 → US4 → US5 in flow order (each step reads earlier steps' data: address rules
  depend on `country`; review renders everything). US6 and US7 depend only on Foundational and can
  run in parallel with US2–US5.
- Inside a story: tests → rules/services → hooks → components → wiring → E2E.

## Parallel Example: User Story 1

```text
T020 age.test.ts | T021 phone.test.ts | T022 personal-info.test.ts | T023 email-availability.test.ts
T024 hooks tests | T025 countries.test.ts
then T028 | T029 | T030 | T031 in parallel
```

## Implementation Strategy

1. MVP = Setup + Foundational + US1 (a validated, navigable step 1).
2. Add US2, US3, US4, US5 to reach a submittable flow (all P1 + selfie).
3. Add US6 (draft) and US7 (theme/language), then Polish.
4. Every task: red test → green code → refactor → gates.
