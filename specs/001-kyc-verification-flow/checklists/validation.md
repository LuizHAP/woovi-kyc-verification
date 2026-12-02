# Validation: KYC Verification Flow

**Date**: 2026-12-01 · **Branch**: `001-kyc-verification-flow` · Next.js 16.4.6, React 19.3.1, TypeScript 7.0.2

## Gates

| Gate | Command | Result |
|------|---------|--------|
| Lint (incl. import boundaries) | `npm run lint` | no errors; 1 jsx-a11y warning on the dropzone button (`aria-invalid` on a native button, kept because it is how the invalid state reaches screen readers) |
| Types | `npm run typecheck` | clean |
| Unit + component | `npm run test:coverage` | 55 files, 388 tests passing (includes 64 Storybook stories rendered with axe) |
| Coverage (100%, enforced in `vitest.config.ts`) | same | statements 100% (835/835), branches 100% (475/475), functions 100% (263/263), lines 100% (710/710) |
| Build | `npm run build` | `/` prerendered as static |
| E2E | `npm run test:e2e` | 31 passed, 13 skipped: Chromium-only specs on the WebKit project (fake camera ×2, viewport sweep ×5, keyboard ×1, install and offline ×2, focus clear of the action bar ×1) and phone-only specs on the Chromium project (slim action bar ×1, long labels at 320 px ×1) |
| E2E against production | smoke, full flow and PWA specs with `baseURL` set to the Vercel URL | 10 passed, 2 skipped |
| Storybook build | `npm run build-storybook` | 82 entries (19 Docs pages), no console errors in the rendered stories |
| Lighthouse, mobile | Chrome DevTools on the production URL, with the service worker | Accessibility 100, Best Practices 100, SEO 100 |
| Lighthouse, desktop | same | Accessibility 100, Best Practices 100, SEO 100 |
| axe (WCAG 2.2 AA tags) | `e2e/full-flow.spec.ts` | no serious/critical violations on any step or the success screen |
| Console | `e2e/full-flow.spec.ts` | no `console.error`, `console.warn` or page errors across the full flow |

## Quickstart scenarios

| # | Evidence | Result |
|---|----------|--------|
| Q1 Required fields | `personal-info-step.test.tsx` "shows every required error…"; E2E `full-flow` "blocks moving on with invalid fields" | pass |
| Q2 Underage | `personal-info-step.test.tsx` "blocks people under 18"; `age.test.ts` | pass |
| Q3 Registered email | `personal-info-step.test.tsx` "checks whether the email is already registered"; E2E `full-flow` | pass |
| Q4 Navigation + focus | `kyc-flow.test.tsx` "goes back keeping the saved values and moves focus…"; E2E heading focus assertion in `full-flow` | pass |
| Q5 Upload rules | `file-upload.test.tsx` (preview, > 5 MB, unsupported format, drop highlight, multiple files); `file.test.ts` signature checks; E2E uploads in every flow | pass |
| Q6 CEP and UF | `address-step.test.tsx` (BR mask + UF select, free text for US); E2E `fillAddress` | pass |
| Q7 Document rules | `identity-step.test.tsx`; `identity.test.ts`; `cpf.test.ts` | pass |
| Q8 Selfie | `selfie-step.test.tsx`, `use-camera.test.tsx`; E2E `selfie.spec.ts` (fake camera capture, blocked camera → upload) | pass |
| Q9 Review and edit | `review-step.test.tsx`; `kyc-flow.test.tsx` "returns to the review after editing"; E2E `full-flow` edit city → Review shows "Campinas", CPF `***.982.247-**` | pass |
| Q10 Submit | `review-step.test.tsx` (terms required, single submit, failure + Try again); E2E `full-flow` both paths | pass |
| Q11 Draft | `draft.test.ts`, `use-draft-persistence.test.tsx`, `draft-banner.test.tsx`, `flow-actions.test.tsx`, `kyc-flow.test.tsx`; E2E `draft.spec.ts` (reload restores text, not files; Start over cancel/confirm) | pass |
| Q12 Theme and language | `theme-toggle.test.tsx`, `language-switcher.test.tsx`, `i18n.test.tsx`; E2E `preferences.spec.ts` (dark scheme, persistence, pt-BR errors) | pass |
| Q13 Responsive | E2E `responsive.spec.ts` at 320/768/1024/1440/1920 px, no horizontal overflow, screenshots in the test output | pass |
| Q14 Keyboard only | E2E `keyboard.spec.ts`: steps 1–2 with Tab/Enter/typeahead, file picker opened with Enter, focus ring present | pass for steps 1–2; steps 3–5 use the same primitives (radio group, buttons, checkbox) but are not driven keyboard-only in a test |
| Q15 Lighthouse | see Gates | pass (100) |
| Q16 Install and offline | `manifest.test.ts`, `use-service-worker.test.ts`, `service-worker.test.ts`; E2E `pwa.spec.ts` (manifest and icons served, worker active, offline reload shows step 1 with the draft; fails with the page fallback removed) | pass |
| Q17 Component docs | `stories.test.tsx` (19 required story files, 64 stories, axe on each; fails when a story drops an accessible name or renders nothing); static build deployed at https://woovi-kyc-storybook.vercel.app | pass |

Reduced motion (T081): E2E `preferences.spec.ts` sees 0 running animations with
`prefers-reduced-motion: reduce` and 24 without it.

## Found and fixed during validation

- Step heading focus and the step announcement never fired in the real flow (each step remounts
  its shell); moved to `KycFlow`.
- `new Date()` during prerender broke `next build` with Cache Components; the date picker `max` is
  now set after hydration.
- Primary button hover fell to about 3.4:1 contrast; hover now darkens (light) or lightens under
  dark text (dark).
- Upload dropzone: accessible name did not contain the visible prompt, and the hidden file input
  was a second "button" for screen readers; both fixed with tests.
- Phone action bar (code review): it was tall and pinned Clear step and Start over with it. Back and
  the primary button now share one slim row and the secondary actions follow the bar. Long labels
  ("Save and return to review", "Submit verification") overflowed at 320 px next to Back; they now
  wrap. A field receiving focus could end up behind the bar (WCAG 2.4.11); phones get
  `scroll-padding-bottom`. Each has an E2E test in `responsive.spec.ts` that fails on the old code.
- Coverage raised from about 96% to 100%: dead defensive branches were removed (behavior unchanged,
  the full suite passes) instead of being excluded, and every new test was proven against a
  mutation of the line it covers.
