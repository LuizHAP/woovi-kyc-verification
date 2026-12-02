# Validation: KYC Verification Flow

**Date**: 2026-12-01 · **Branch**: `001-kyc-verification-flow` · Next.js 16.4.6, React 19.3.1, TypeScript 7.0.2

## Gates

| Gate | Command | Result |
|------|---------|--------|
| Lint (incl. import boundaries) | `npm run lint` | clean |
| Types | `npm run typecheck` | clean |
| Unit + component | `npm run test:coverage` | 45 files, 238 tests passing |
| Coverage (≥ 80%) | same | statements 95.83%, branches 90.47%, functions 96.16%, lines 97.75% |
| Build | `npm run build` | `/` prerendered as static |
| E2E | `npm run test:e2e` | 26 passed, 8 skipped (Chromium-only specs on the WebKit project: fake camera ×2, viewport sweep ×5, keyboard ×1) |
| Lighthouse, mobile | Chrome DevTools, `next start` | Accessibility 100, Best Practices 100, SEO 100 |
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
