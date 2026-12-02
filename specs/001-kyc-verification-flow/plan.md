# Implementation Plan: KYC Verification Flow

**Branch**: `001-kyc-verification-flow` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-kyc-verification-flow/spec.md`

## Summary

A single-page, five-step KYC flow (personal info, address, identity, selfie, review) built as a
Next.js App Router application. Each step is its own React Hook Form instance validated by a Zod
schema; a reducer-backed `KycFlowProvider` owns navigation, collected data, files and submission
status. Validation rules are pure functions in `src/lib/validation` (CPF, age, phone, postal code,
file signature), so they are unit-tested first. UI is composed from shadcn/ui primitives themed
by the design tokens in [design-system.md](./design-system.md). Services (email availability,
submission) are in-browser simulations. Text fields and the current step are auto-saved to
`localStorage`; files never are. The UI ships in English (default) and Brazilian Portuguese, in
light and dark themes. Work is test-first: every behavior gets a failing Vitest/RTL test before
code, and Playwright covers the end-to-end flow.

## Technical Context

**Language/Version**: TypeScript 7.0.2 (`tsc` via the `@typescript/native` alias) with the
TypeScript 6.0.2 API kept as `typescript` for tooling (see research R2); Node.js 22 LTS+.

**Primary Dependencies**: Next.js 16.4.6 (App Router, Turbopack), React 19.3, Tailwind CSS 4.3,
shadcn/ui (CLI 4.23, Radix primitives, lucide-react icons), React Hook Form 7.92 + Zod 4.6 +
@hookform/resolvers 7, next-themes, libphonenumber-js. Storybook 11.0 (`@storybook/nextjs-vite`,
addon-docs, addon-a11y) for component documentation (research R20).

**Storage**: Browser `localStorage` for the draft, theme and locale. No server storage.

**Testing**: Vitest 5.1 + React Testing Library 16 + user-event 14 + jest-dom (jsdom 31);
@vitest/coverage-v8 for coverage; Playwright 1.65 + @axe-core/playwright for end-to-end and
accessibility checks; axe-core in Vitest for every Storybook story.

**Target Platform**: Evergreen browsers (Chrome, Safari, Firefox, Edge; iOS Safari and Android
Chrome for the camera), deployed as a static-capable Next.js app on Vercel.

**Project Type**: Web application (frontend only).

**Performance Goals**: Largest Contentful Paint under 2.5 s on a mid-range phone; step change
renders under 100 ms; email check fires once per 500 ms pause.

**Constraints**: No data leaves the browser; files up to 5 MB; no horizontal scroll from 320 px
to 1920 px; WCAG 2.2 AA; zero console errors or warnings; motion ≤ 250 ms and disabled under
`prefers-reduced-motion`.

**Scale/Scope**: 1 route, 5 steps + success screen, ~15 shared UI components, ~8 custom hooks,
2 locales, 2 themes.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|-----------|------|--------|
| I. Test-First | `tasks.md` orders a failing test before each implementation task; coverage threshold enforced in `vitest.config.ts` at 100% (above the constitution minimum of 80%); Playwright covers US1–US8 | PASS |
| II. Componentization | `src/components/ui` (shadcn + FileUpload, Stepper, FormField), `src/components/kyc` (steps), hooks in `src/hooks`, rules in `src/lib/validation` | PASS |
| III. Theme and Design System | Tokens from the KYC Verify design system, pasted into `globals.css`; next-themes provider; no literal colors | PASS |
| IV. Accessibility | Labels + `aria-describedby` via `FormField`; focus to step heading; live region; 44 px targets; axe in E2E | PASS |
| V. Mobile-First | Tailwind mobile-first; `md` (768) and `lg` (1024) breakpoints; compact stepper below `md` | PASS |
| VI. Current Stack | Latest stable versions recorded above; TS strict; English code and docs | PASS (see R2 for the TS 7 tooling split) |
| VII. Simplicity and Privacy | Simulated services in `src/services`; draft schema excludes files | PASS |

Post-design re-check (after data-model and contracts): PASS, no new violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-kyc-verification-flow/
├── spec.md              # What and why
├── plan.md              # This file
├── research.md          # Decisions and rejected alternatives
├── design-system.md     # Tokens, scales, screen layout notes, artifact links
├── data-model.md        # Entities, Zod rules, state machine
├── quickstart.md        # Setup + validation scenarios
├── contracts/
│   ├── services.md      # Simulated service interfaces
│   ├── draft-storage.md # localStorage draft schema
│   └── ui-components.md # Component API documentation
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks output
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── layout.tsx            # fonts, providers, metadata
│   ├── page.tsx              # renders <KycFlow />
│   ├── error.tsx             # route error boundary (FR-086)
│   ├── globals.css           # Tailwind + design tokens
│   ├── manifest.ts           # web app manifest (FR-088)
│   ├── apple-icon.png        # 180 px home screen icon (FR-089)
│   └── providers.tsx         # ThemeProvider + I18nProvider (client)
├── components/
│   ├── ui/                   # shadcn primitives + FileUpload, Stepper, FormField, Combobox,
│   │                         # ConfirmDialog, ObjectUrlImage (no KYC knowledge)
│   ├── kyc/                  # KycPage, KycFlow, KycFlowProvider, flow-reducer, KycStep,
│   │   │                     # StepShell, StepFooter, ErrorSummary, FlowActions, DraftBanner,
│   │   │                     # TermsDialog, SuccessScreen, use-multi-step-form,
│   │   │                     # use-draft-persistence, use-report-pending
│   │   ├── steps/            # one file per step: personal-info, address, identity, selfie, review
│   │   └── fields/           # country-field, phone-field (shared by steps)
│   └── layout/               # AppHeader, ThemeToggle, LanguageSwitcher, SkipLink,
│                             # ServiceWorker (registers public/sw.js in production)
├── hooks/                    # generic: use-debounced-value, use-email-availability,
│                             # use-file-upload, use-camera, use-step-focus, use-is-client,
│                             # use-submit-verification
├── lib/
│   ├── validation/           # cpf, age, phone, postal-code, file, schemas
│   ├── format/               # masks (cpf, cep, phone), file size, masking for review
│   ├── countries.ts          # ISO 3166-1 list + localized names
│   ├── draft.ts              # draft serialization and storage (contracts/draft-storage.md)
│   ├── kyc.ts                # step keys and flow data types
│   └── utils.ts              # cn()
├── i18n/                     # I18nProvider, useTranslation, dictionaries/en.ts, pt-BR.ts
├── services/                 # email-availability.ts, verification.ts (simulated)
└── test/                     # setup.ts, test utils (renderWithProviders), fixtures

e2e/                          # Playwright specs
public/sw.js                  # service worker (FR-090, FR-091)
public/icons/                 # manifest icons 192/512, maskable
.storybook/                   # Storybook main and preview (theme and locale toolbar)
src/**/*.stories.tsx          # stories colocated with their component
```

**Structure Decision**: a single Next.js project at the repository root. Hooks that read the
KYC flow state live in `components/kyc/` because `src/hooks` may not import KYC code (import
matrix in AGENTS.md, enforced by eslint-plugin-boundaries). Unit and component tests
are colocated (`*.test.ts(x)` next to the file under test) so each module and its proof move
together; end-to-end specs live in `e2e/`.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Two TypeScript packages (TS 7 native + TS 6 API alias) | The brief asks for the latest versions; TS 7.0.2 is latest but ships no compiler API, and typescript-eslint (inside eslint-config-next) refuses TS 7 | Pinning only TS 6 is not the latest version; TS 7 only breaks `npm run lint` |
| ESLint 9.39 instead of 10.16 | eslint-config-next 16.4.6 plugins (import, jsx-a11y, react) declare peer ranges up to ESLint 9 | ESLint 10 installs with invalid peers and is unsupported by the Next config |
