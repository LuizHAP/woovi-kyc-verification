<!--
Sync Impact Report
- Version: (template) → 1.0.0
- Principles defined: I. Test-First (TDD), II. Componentization, III. Centralized Theme and
  Design System, IV. Accessibility, V. Mobile-First and Responsive, VI. Current Stack and Strict
  Typing, VII. Simplicity and Privacy
- Added sections: Technical Constraints, Development Workflow and Quality Gates
- Removed sections: none
- Deferred TODOs: none
-->

# KYC Verification System Constitution

## Core Principles

### I. Test-First (TDD) — NON-NEGOTIABLE

- Every new or changed behavior MUST start with a failing test (Red), followed by the minimum
  implementation that makes it pass (Green), and only then refactoring (Refactor).
- Unit and component tests use Vitest + React Testing Library; end-to-end flows use Playwright.
- Tests MUST assert what the user sees or what the system receives (text, ARIA role, submitted
  payload), never internal implementation state.
- Minimum coverage of 80% for lines, functions and branches in `src/lib`, `src/hooks` and
  `src/components/kyc`. A change that drops coverage below that is rejected.
- A test that passes without its corresponding change does not count as coverage.

**Rationale**: the challenge evaluates production-ready code; TDD gives every requirement in the
spec an executable proof and prevents regressions when shared components are refactored.

### II. Componentization

- Generic, domain-agnostic components live in `src/components/ui` (shadcn/ui primitives plus
  project components such as FileUpload and Stepper). KYC flow components live in
  `src/components/kyc`.
- Every component MUST have typed props with explicit defaults and a single responsibility.
- Reusable logic MUST be extracted into hooks in `src/hooks` (e.g. `useMultiStepForm`,
  `useFileUpload`, `useEmailAvailability`). Pure validation rules live in `src/lib/validation`.
- A pattern repeated in two places MUST become a shared component or hook.

**Rationale**: componentization and no duplication are explicit evaluation criteria.

### III. Centralized Theme and Design System

- Every color, type size, spacing step, shadow and radius MUST come from design tokens defined in
  one place (`src/app/globals.css` theme layer, documented in `specs/<feature>/design-system.md`)
  and exposed to Tailwind and shadcn/ui through CSS custom properties.
- Required palettes: primary, secondary, neutral. Semantic colors: success, warning, error
  (destructive), info. A type scale (headings, body, label), a spacing scale and elevation levels.
- The theme MUST support light and dark mode through a context-based ThemeProvider that respects
  `prefers-color-scheme` and allows a manual toggle.
- Components MUST NOT use literal color or spacing values outside the tokens.
- The visual design MUST be produced from a design system before implementation, and the build
  MUST follow it; deviations are recorded in the feature's `research.md`.

**Rationale**: visual consistency and theme scalability are challenge requirements.

### IV. Accessibility

- The interface MUST meet WCAG 2.2 level AA and score 90+ on Lighthouse Accessibility.
- Every interactive control MUST be keyboard operable, have an accessible name and a visible focus
  indicator.
- On step change, focus MUST move to the step heading; validation errors MUST be announced
  (`aria-invalid`, `aria-describedby`, an `aria-live` region).
- Touch targets MUST be at least 44×44 px.
- Component tests MUST query elements by role and accessible name (`getByRole`).

**Rationale**: accessibility is an evaluation criterion and a product quality bar.

### V. Mobile-First and Responsive

- Styles are written mobile first and extended by breakpoints: mobile 320–767 px, tablet
  768–1023 px, desktop 1024 px+.
- The layout MUST work without horizontal scrolling from 320 px to 1920 px+.
- Step navigation MUST have a compact mobile version ("Step X of 5" + progress bar) and a full
  stepper from tablet up.

**Rationale**: the challenge requires the flow to work flawlessly from 320 px to 1920 px+.

### VI. Current Stack and Strict Typing

- Stack: Next.js (App Router), React, TypeScript with `strict: true`, Tailwind CSS and shadcn/ui,
  each at the latest stable version at project creation. Exact versions are recorded in the
  feature's `plan.md` and in `package.json`.
- Function components and hooks only. No `any` without a written justification.
- All code, identifiers, comments, commit messages and documentation are in English. The UI ships
  in English and Brazilian Portuguese.
- Every new dependency MUST be justified in the feature's `research.md`.

**Rationale**: the project brief asks for the latest versions and TypeScript; strict typing
reduces integration errors between steps.

### VII. Simplicity and Privacy

- There is no real backend. External services (email availability check, final submission) are
  simulated in `src/services` with artificial latency and documented contracts.
- Personal data and documents MUST NOT leave the browser. The draft saved to `localStorage` MUST
  NOT include binary files or the selfie.
- YAGNI: build only what the spec asks for. Bonus items are built only when listed in the spec.

**Rationale**: the scope is a frontend challenge; simulating services keeps the focus and avoids
exposing sensitive data.

## Technical Constraints

- Rendering: App Router, with the flow page as an isolated Client Component and everything else as
  Server Components where possible.
- Forms: React Hook Form + Zod (schemas shared between field-level and step-level validation).
- Files: PDF, JPG and PNG up to 5 MB, validated by content signature and size before preview.
- Camera: `navigator.mediaDevices.getUserMedia`, falling back to upload when permission is denied
  or the API is missing.
- No console errors or warnings in development or production. An error boundary at route level.

## Development Workflow and Quality Gates

- Spec Kit flow: constitution → specify → clarify (when ambiguous) → plan → tasks → implement.
  All feature documentation lives in `specs/<feature>/`.
- In `tasks.md`, every implementation task is preceded by its test task.
- Gates before a story is done: `npm run lint`, `npm run typecheck`, `npm run test:coverage`
  (≥ 80%), `npm run build` and `npm run test:e2e` all green.
- A scope change requires updating `spec.md` before the code.

## Governance

- This constitution supersedes any other project practice. Plans and tasks MUST pass the
  "Constitution Check" in `plan.md`.
- Amendments require: a description of the change, its rationale, an update to this file with a
  new Sync Impact Report, and a review of the affected artifacts in `specs/`.
- Semantic versioning: MAJOR for removing or redefining a principle, MINOR for a new principle or
  section, PATCH for wording clarifications.
- Every code review MUST check compliance with principles I to VII; deviations need a
  justification recorded under "Complexity Tracking" in `plan.md`.

**Version**: 1.0.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-01
