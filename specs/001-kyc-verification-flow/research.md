# Research: KYC Verification Flow

All versions were resolved from the npm registry on 2026-12-01.

## R1. Framework and scaffold

- **Decision**: Next.js 16.4.6 App Router scaffolded with `create-next-app@16.4.6 --ts --tailwind
  --eslint --app --src-dir --import-alias "@/*"`, React 19.3.
- **Rationale**: the brief asks for React + Next.js + TypeScript at their latest versions. The flow
  is a single client-heavy route; the App Router still gives Server Components for the shell,
  static prerendering, route-level `error.tsx` and font optimization.
- **Alternatives considered**: Vite + React SPA (lighter, but the brief names Next.js); Pages
  Router (legacy).
- **Note**: Next 16.4 writes an `AGENTS.md` pointing to the version-matched docs in
  `node_modules/next/dist/docs/`; it is kept in the repo.

## R2. TypeScript 7 and the lint toolchain

- **Decision**: `"@typescript/native": "npm:typescript@7.0.2"` provides `tsc` for
  `npm run typecheck`; `"typescript": "npm:@typescript/typescript6@6.0.2"` provides the compiler
  API that typescript-eslint and Next's build-time type check import.
- **Rationale**: TypeScript 7.0 is the latest stable release and `next build` + `tsc` pass with it
  (verified in a scratch scaffold), but TS 7 ships no JS API and typescript-eslint throws
  "typescript-eslint does not support TS 7.0". This is the side-by-side setup Microsoft documents
  in the TS 7.0 announcement.
- **Alternatives considered**: TS 5.x as create-next-app pins (not latest); TS 7 only (breaks
  ESLint entirely).

## R3. ESLint version

- **Decision**: ESLint 9.39.5 with eslint-config-next 16.4.6 (flat config).
- **Rationale**: ESLint 10.16 installs, but eslint-plugin-import, jsx-a11y and react inside
  eslint-config-next declare peers up to `^9`. The latest supported major is used.
- **Alternatives considered**: ESLint 10 with overrides (unsupported peer combination); Biome
  (drops the Next and jsx-a11y rules).

## R4. Styling and component library

- **Decision**: Tailwind CSS 4.3 + shadcn/ui (CLI 4.23, `new-york` style, CSS variables, lucide
  icons). Components are copied into `src/components/ui` and themed by the design tokens.
- **Rationale**: the user asked for a ready-made component library to raise visual quality.
  shadcn/ui gives accessible Radix primitives (Dialog, AlertDialog, Select, Popover, Checkbox,
  RadioGroup) while keeping the code in the repo, so the theme stays centralized (Principle III).
- **Alternatives considered**: MUI (runtime CSS-in-JS, heavier, harder to align with Tailwind
  tokens); Chakra; Mantine. All ship as opaque dependencies.

## R5. Design system source

- **Decision**: an original design system, "KYC Verify Design System", published as an Artifact,
  and a screen design ("KYC Verification Flow") built from it. Tokens, scales and per-screen
  layout notes are copied into [design-system.md](./design-system.md), which feeds
  `src/app/globals.css`.
- **Rationale**: the user asked to design the project from a design system via Artifact; the
  constitution requires the visual design to exist before implementation.
- **Alternatives considered**: shadcn default neutral theme (no identity); reusing Woovi branding
  (not ours to reproduce).

## R6. Forms and validation

- **Decision**: one React Hook Form instance per step with `zodResolver`; `mode: "onTouched"` for
  real-time feedback after the first blur, `reValidateMode: "onChange"`. Zod error messages are
  i18n keys, translated at render time.
- **Rationale**: RHF keeps re-renders local to the step; Zod schemas are pure and unit-testable,
  and `superRefine` handles cross-field rules (country-dependent postal code and state, document
  type-dependent number and back side).
- **Alternatives considered**: one form for all steps (validating only the visible fields is
  brittle); Formik (heavier re-renders, less active); custom hook only (reinvents RHF).

## R7. Flow state

- **Decision**: `KycFlowProvider` = `useReducer` + Context. Actions: `SAVE_STEP`, `GO_TO_STEP`,
  `NEXT`, `BACK`, `EDIT_FROM_REVIEW`, `CLEAR_STEP`, `RESET`, `SUBMIT_START`, `SUBMIT_SUCCESS`,
  `SUBMIT_FAILURE`, `RESTORE_DRAFT`. `useMultiStepForm` exposes the navigation API.
- **Rationale**: the challenge asks for `useReducer` and `useContext` where state is complex;
  a pure reducer is trivially unit-tested.
- **Alternatives considered**: Zustand / Redux (extra dependency for one screen).

## R8. Phone numbers

- **Decision**: libphonenumber-js (min metadata) for calling codes, as-you-type formatting and
  `isValidPhoneNumber`. The field is a calling-code select (default BR +55) plus a national number.
- **Rationale**: correct per-country rules (including Brazilian DDDs) without hand-maintained
  tables.
- **Alternatives considered**: a regex per country (wrong for most countries); the full metadata
  build (larger bundle).

## R9. Country list

- **Decision**: ISO 3166-1 alpha-2 codes from libphonenumber-js `getCountries()`, names from
  `Intl.DisplayNames` in the active locale, Brazil pinned first, searchable through the shadcn
  Combobox (Popover + Command).
- **Rationale**: no extra country dataset; names localize for free.

## R10. Date of birth input

- **Decision**: native `<input type="date">` styled as the shadcn Input, with `max` = today − 18
  years as a hint and the real rule in Zod.
- **Rationale**: the native picker is accessible, keyboard friendly and opens the OS wheel on
  phones; a calendar popover is a poor fit for birth dates decades back.

## R11. File type validation

- **Decision**: read the first 8 bytes with `Blob.slice().arrayBuffer()` and match signatures:
  PDF `25 50 44 46`, PNG `89 50 4E 47 0D 0A 1A 0A`, JPEG `FF D8 FF`. Size check first
  (≤ 5 × 1024 × 1024 bytes). Previews via `URL.createObjectURL`, revoked on removal/unmount.
- **Rationale**: FR-031 requires validation by content, not extension.
- **Alternatives considered**: `file.type` only (spoofable by renaming); react-dropzone (the
  drag-and-drop part is ~40 lines with native events).

## R12. Camera

- **Decision**: `useCamera` wraps `getUserMedia({ video: { facingMode: "user" } })`, maps
  `NotAllowedError` → `denied`, `NotFoundError`/`OverconstrainedError` → `unavailable`,
  `NotReadableError` → `busy`, stops every track on unmount and on capture, and captures to JPEG
  through a canvas.
- **Rationale**: FR-051..053; fallback upload reuses `FileUpload` with images only.

## R13. Theme switching

- **Decision**: next-themes (`attribute="class"`, `defaultTheme="system"`, `enableSystem`).
- **Rationale**: shadcn's documented pattern; injects the pre-hydration script that avoids a
  flash of the wrong theme and persists the choice. It is context-based, as Principle III asks.
- **Alternatives considered**: a hand-written provider (needs its own blocking script to avoid
  the flash).

## R14. Internationalization

- **Decision**: a small typed `I18nProvider` (Context) with `en` and `pt-BR` dictionaries,
  `t(key, params)`, locale persisted in `localStorage` and mirrored to `<html lang>`. English is
  the default.
- **Rationale**: one route, no locale in the URL and no server-side translation needed; the typed
  dictionary makes a missing key a compile error.
- **Alternatives considered**: next-intl (routing and server features unused here).

## R15. Draft persistence

- **Decision**: `useDraftPersistence` writes `{ version: 1, updatedAt, currentStep,
  completedSteps, data }` to `localStorage["kyc-draft"]` 300 ms after the last change; reads and
  validates it with a Zod schema on mount; a failing parse deletes the key. Files, selfie and the
  terms checkbox are excluded. All storage access is wrapped in try/catch.
- **Rationale**: FR-070..073 and the private-browsing edge case.

## R16. Simulated services

- **Decision**: `checkEmailAvailability(email, signal)` resolves after 400 ms, `available: false`
  for `taken@example.com` and `*@registered.example`, rejects for `*@error.example`.
  `submitVerification(payload)` resolves after 1200 ms with `KYC-` + 8 base-36 characters, rejects
  when the full name starts with "Fail". Both honor `AbortSignal`.
- **Rationale**: Principle VII; deterministic triggers make the error paths demonstrable and
  testable.

## R17. Motion

- **Decision**: CSS transitions/keyframes from `tw-animate-css` (installed by shadcn) at
  150–250 ms, wrapped in `motion-safe:`.
- **Rationale**: FR-085; no animation library needed for fades and slides.
- **Alternatives considered**: Motion (framer-motion) — extra ~30 kB for the same effects.

## R18. Testing strategy

- **Decision**: Vitest 5 (jsdom) + RTL for rules, hooks and components, colocated; coverage V8
  with 100% thresholds (raised from 80% once the flow was complete) on `src/lib`, `src/hooks`, `src/components/kyc`; Playwright (Chromium +
  mobile WebKit project at 390 px) for the full flow, draft restore and axe checks, with a fake
  camera (`--use-fake-device-for-media-stream`) on Chromium.
- **Rationale**: Principle I; the camera and real layout need a browser, the rules do not.
- **Test-run hygiene**: test commands run under a process group so a timeout kills Vitest
  workers too.

## R19. Installable app (PWA)

- **Decision**: Next.js metadata routes for the manifest (`src/app/manifest.ts`) and the Apple
  touch icon (`src/app/apple-icon.png`), static PNG icons in `public/icons/` generated once from
  the app's SVG mark, and a hand-written service worker in `public/sw.js` registered by a small
  client component only in production builds. Pages are network-first with a cache fallback;
  `/_next/static/*` (content-hashed) is cache-first; the cache name carries a version so a new
  worker deletes old caches on activate. `sw.js` is served with `Cache-Control: no-cache` and a
  `Content-Security-Policy` of `default-src 'self'` (Next.js PWA guide).
- **Rationale**: FR-088 to FR-091. The app has one route and no backend, so after one visit the
  whole flow works offline with about 40 lines of worker code. Chrome no longer requires a
  service worker to install, but offline reload is what makes the installed app useful.
- **Alternatives considered**: Serwist (the option the Next.js guide links for offline caching):
  precaching of the full build manifest and a build plugin, more than one route needs.
  next-pwa: unmaintained and webpack-only, while the project builds with Turbopack. Registering
  the worker in development: it would serve stale chunks during hot reload.

## R20. Component documentation (Storybook)

- **Decision**: Storybook 11.0 with the `@storybook/nextjs-vite` framework, `addon-docs`
  (autodocs props tables) and `addon-a11y` (axe panel). Tailwind is applied through
  `@tailwindcss/vite` and `src/app/globals.css` is imported in the preview, so stories use the
  same tokens. Toolbar globals switch the `dark` class and the locale. Stories are colocated
  (`button.stories.tsx` next to `button.tsx`). A Vitest test loads every story with
  `composeStories`, renders it and runs axe-core on it (FR-094), so a broken or inaccessible story
  fails `npm test`. The static build is deployed as its own Vercel project.
- **Rationale**: FR-092 to FR-094 and the "Component API documentation" deliverable. The Vite
  framework matches the Vitest setup (same plugins, aliases) and starts faster than the webpack
  framework. Running stories in the existing jsdom suite reuses the current test runner instead
  of adding a browser-mode runner.
- **Alternatives considered**: `@storybook/nextjs` (webpack): slower, and the app itself builds
  with Turbopack. `@storybook/addon-vitest` in browser mode: real browser rendering, but a second
  Vitest project with Playwright browsers for checks that jsdom already covers (color contrast
  is covered by the Playwright axe scans of the real app). Ladle: lighter, but no autodocs props
  tables.
