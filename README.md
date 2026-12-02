# KYC Verify

A five-step identity verification flow (KYC) built for the Woovi frontend challenge
["KYC Verification System"](https://github.com/woovibr/jobs/blob/main/challenges/kyc-verification-system.md):
personal information, address with proof, identity document, live selfie, and review and submit.
Everything runs in the browser; the backend calls are simulated.

**Live demo:** https://woovi-kyc-verification.vercel.app (installable, works offline after the first visit)

**Component docs (Storybook):** https://woovi-kyc-storybook.vercel.app

## Running it

Requirements: Node.js 22 or newer, npm 10 or newer.

```bash
npm install
npm run dev                       # http://localhost:3000
npx playwright install chromium webkit   # once, for the E2E suite
```

| Script | What it does |
|--------|--------------|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint, including the folder import rules |
| `npm run typecheck` | `tsc --noEmit` with TypeScript 7 |
| `npm test` | Unit and component tests (Vitest) |
| `npm run test:coverage` | Same, failing under 100% coverage |
| `npm run test:e2e` | Playwright: desktop Chromium (fake camera) and mobile WebKit at 390 px |
| `npm run storybook` | Storybook at http://localhost:6006 |
| `npm run build-storybook` | Static Storybook in `storybook-static/` |

### Test data

| Purpose | Value |
|---------|-------|
| Valid CPF | `529.982.247-25` |
| Email already registered | `taken@example.com`, anything `@registered.example` |
| Email check fails | anything `@error.example` |
| Submission fails | full name starting with `Fail` (for example `Fail Silva`) |
| Valid Brazilian phone / CEP | `11 91234-5678` / `01310-100` |

## How it was built

**Spec first.** The project uses [GitHub Spec Kit](https://github.com/github/spec-kit). Behavior is
defined in [`specs/001-kyc-verification-flow/`](specs/001-kyc-verification-flow/) before any code:

- [spec.md](specs/001-kyc-verification-flow/spec.md): user stories, functional requirements (FR-001 to FR-087), success criteria
- [plan.md](specs/001-kyc-verification-flow/plan.md) and [research.md](specs/001-kyc-verification-flow/research.md): stack and the reasons behind each choice
- [data-model.md](specs/001-kyc-verification-flow/data-model.md): validation rules per field and the flow state machine
- [contracts/](specs/001-kyc-verification-flow/contracts/): component API, simulated services, draft storage format
- [design-system.md](specs/001-kyc-verification-flow/design-system.md): theme tokens, typography, spacing, light and dark palettes
- [tasks.md](specs/001-kyc-verification-flow/tasks.md): the ordered task list, test task before each implementation task
- [checklists/validation.md](specs/001-kyc-verification-flow/checklists/validation.md): gate results and evidence for every quickstart scenario

The live selfie check was added afterwards as a second feature with the same workflow, in
[`specs/002-liveness-challenge/`](specs/002-liveness-challenge/) (spec, plan, research, contract,
tasks and [validation](specs/002-liveness-challenge/checklists/validation.md)).

The project constitution is [`.specify/memory/constitution.md`](.specify/memory/constitution.md).

**Test first.** Every behavior started as a failing test (red, green, refactor). Tests query the
DOM by role and accessible name, the way a user or screen reader finds things. Where a test was
written after its code, it was proven against a mutation (the code broken on purpose) so it can fail.

**Design.** The design system and the screens were designed before the code, then turned into
tokens in `src/app/globals.css`. The theme guide (colors in light and dark, type scale, spacing,
radius, shadows) is [design-system.md](specs/001-kyc-verification-flow/design-system.md), and
every component can be browsed in [Storybook](https://woovi-kyc-storybook.vercel.app).

### Structure

```
src/app                    routes only
src/components/kyc         the flow: provider, reducer, shell, review, success, draft banner
src/components/kyc/steps   one file per step; a step never imports another step
src/components/kyc/fields  fields shared by steps (country, phone)
src/components/layout      header, theme toggle, language switcher, skip link
src/components/ui          shadcn/ui primitives and generic components (no KYC knowledge)
src/hooks                  generic hooks (camera, file upload, debounce, email check)
src/services               simulated backend calls
src/lib                    pure functions: validation schemas, formatting, draft storage
src/i18n                   typed dictionaries (English, Brazilian Portuguese)
e2e                        Playwright specs
```

Which folder may import which is enforced by `eslint-plugin-boundaries` (the matrix is in
[AGENTS.md](AGENTS.md)). A Claude Code hook (`.claude/hooks/lint-boundaries.sh`) runs that lint on
every edited file, so a wrong import is caught while the code is written.

### Main decisions

- **One reducer for the whole flow** (`flow-reducer.ts`) behind a context. Each step owns its form
  (React Hook Form + Zod) and hands validated values to the reducer on Continue. Typed but unsaved
  text is kept separately (`pending`) so Back and the draft never lose what was typed.
- **Validation messages are i18n keys** produced by the Zod schemas, so switching language
  translates errors already on screen.
- **Files never leave memory.** The draft in `localStorage` holds text only; the submission
  payload holds file name, size and type. File types are checked by their first bytes, not by
  extension.
- **Live selfie check:** with the camera on, the person follows three random prompts (blink, turn
  left or right, smile, open the mouth) drawn on the video: a face oval that turns green, a 3-2-1
  countdown, a head-turn meter, progress dots and an 8-second bar per prompt. The selfie is taken
  automatically once all three are done. A photo or a screen held up to the camera cannot respond
  and times out, and a second face fails the check. Face tracking runs in the browser (MediaPipe
  Face Landmarker), so no frame leaves the device. The rules are a pure state machine in
  `src/lib/liveness.ts`, tested frame by frame. If the tracker cannot load, the camera turns off and
  the upload field takes over (specs/002, research L1–L7).
- **Installable and offline:** a web app manifest with app icons, and a small hand-written service
  worker (`public/sw.js`, production builds only). Pages come from the network first with the
  cached copy as fallback, so a new deploy shows up right away and the flow still opens offline.
  Only same-origin GET requests are cached; typed data and files never are (research R19).
- **Component docs:** every UI component and every step has colocated Storybook stories with a
  props table, a theme and language switch in the toolbar and an accessibility panel. A Vitest
  suite renders every story and runs axe on it, so a broken story fails `npm test` (research R20).
- **Accessibility:** focus moves to the new step heading and the step change is announced; errors
  are summarized at the top of the step and linked to each field; every target is at least 44 px;
  animations respect reduced motion.
- **Latest versions:** Next.js 16.4 (App Router, Cache Components), React 19.3, TypeScript 7.
  typescript-eslint does not support TypeScript 7 yet, so TypeScript 6 is installed side by side
  for the linter only (research R2), and ESLint stays on 9 for the same reason.

### Libraries

| Library | Why |
|---------|-----|
| shadcn/ui + Radix UI | Accessible primitives (dialog, select, radio, checkbox) we own and restyle with tokens |
| Tailwind CSS 4 | Tokens as CSS variables, dark mode by class |
| React Hook Form + Zod 4 | Uncontrolled forms with one schema per step as the single source of rules |
| libphonenumber-js | Phone validation and as-you-type formatting for every country |
| next-themes | System, light and dark theme without a flash on load |
| lucide-react | Icons |
| Vitest + Testing Library | Unit and component tests |
| Playwright + axe-core | End-to-end tests with an accessibility scan on every step |
| Storybook 11 (`nextjs-vite`) | Component documentation; the Vite framework shares plugins and aliases with Vitest |
| MediaPipe Face Landmarker (Tasks Vision 1.2.3) | Face landmarks and expressions for the live selfie check. Loaded at runtime from a pinned CDN URL, so its ~10 MB only downloads once the camera is on; not an npm dependency |

## Results

| Gate | Result |
|------|--------|
| Lint, typecheck | no errors; one jsx-a11y warning, explained in the [validation checklist](specs/001-kyc-verification-flow/checklists/validation.md) |
| Unit and component tests | 464 passing (including all 72 stories with axe), 100% statement, branch, function and line coverage, enforced |
| E2E (Chromium desktop, WebKit mobile) | 33 passing, axe clean on every step, no console errors, offline reload works ([details](specs/001-kyc-verification-flow/checklists/validation.md), [live check](specs/002-liveness-challenge/checklists/validation.md)) |
| Lighthouse (production URL) | Accessibility 100, Best Practices 100, SEO 100 (mobile and desktop) |

## Challenges

- **TypeScript 7 and the lint toolchain.** Solved with the side-by-side install described above.
- **Focus on step change.** Each step is its own component, so a heading that focuses itself on
  "step changed" never sees the change. Focus and the announcement moved to the flow, which stays
  mounted; a flow-level test caught this.
- **Prerendering with Cache Components.** The date-of-birth `max` attribute used `new Date()` during
  render, which Next.js 16 refuses to bake into static HTML. It is now set after hydration; the
  18+ rule itself is enforced by the schema on submit.
- **Things the axe scan found:** the primary button's hover color dropped below 4.5:1 contrast, and
  the upload dropzone was exposed twice to screen readers with a name that did not contain its
  visible text. Both fixed, with tests.
- **Testing the service worker.** The worker is plain browser JavaScript outside the bundler, so
  its tests load `public/sw.js` into a fake worker scope with an in-memory cache. Offline reload
  is proven end to end in Chromium; the test fails if the page fallback is removed.
- **Testing the live check without a face.** End-to-end tests replace the MediaPipe bundle with a
  small stub that plays a scripted face (a person following the prompts, or a still photo), so the
  real flow runs in Chromium with a fake camera. The real model was also run on the production
  build with a still video of a face: it found the face, then failed the check as a photo should.
  The camera preview crops the video to fit, so face positions are mapped to the visible part of
  the frame before the oval check.

## What I would do next

- A real backend contract (upload URLs, verification status polling) behind the same service
  interfaces.
- Server-side checks the browser cannot be trusted with: match the selfie against the document
  photo, and verify the live check on the server (signed challenge, recorded frames) so it cannot
  be skipped by editing the page.
- Document checks on capture: read the MRZ of the ID and flag glare, blur and screens.
- Visual regression snapshots of each step in both themes.
- Image compression before upload for large phone photos.

## Time spent

About 3.5 hours over two sittings, measured from the session logs:

- Evening (about 2 hours): constitution, spec, plan and tasks with Spec Kit, design system and
  screen design, project setup, and the five steps built test-first.
- Next morning (about 1.5 hours): GitHub repository and Vercel deploy, installable app with
  offline support, Storybook, the phone action bar fixes from code review, and unit coverage
  raised to 100%.

The implementation was done with an AI coding assistant (Claude Code) driving the Spec Kit
workflow, with each step reviewed and validated by me.
