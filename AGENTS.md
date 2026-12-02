<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# KYC Verify: project rules

Spec-driven (GitHub Spec Kit). The source of truth for behavior is `specs/001-kyc-verification-flow/`
(`spec.md`, `plan.md`, `data-model.md`, `contracts/`, `design-system.md`). The constitution is
`.specify/memory/constitution.md`. Everything (code, comments, docs, commits) is in English.

## Test-first

Every behavior starts with a failing test, then the minimum code, then refactoring. Unit and
component tests are colocated (`foo.ts` → `foo.test.ts`) and query the DOM by role and accessible
name. End-to-end specs live in `e2e/`. Coverage gate: 100% (statements, branches, functions, lines) on `src/lib`, `src/hooks`,
`src/components/kyc`, `src/services`, `src/i18n`.

## Folder layout and import direction

```
src/app                    routes only; page.tsx stays thin
src/components/kyc         the KYC flow (provider, reducer, shell, shared step parts, fields/)
src/components/kyc/steps   one file per step; a step never imports another step
src/components/layout      header, theme toggle, language switcher, skip link
src/components/ui          shadcn primitives + generic components (no KYC knowledge)
src/hooks                  generic hooks (no KYC flow state)
src/services               simulated backend calls
src/lib                    pure functions: validation, formatting, domain types
src/i18n                   provider, hook, dictionaries
src/test                   test-only helpers and fixtures
```

| from \ may import | kyc | kyc-step | layout | ui | hooks | services | lib | i18n |
|---|---|---|---|---|---|---|---|---|
| app | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| kyc | ✓ | ✓ | ✓ | ✓ | ✓ | types only | ✓ | ✓ |
| kyc-step | ✓ | ✗ | ✗ | ✓ | ✓ | types only | ✓ | ✓ |
| layout | ✗ | ✗ | – | ✓ | ✓ | ✗ | ✓ | ✓ |
| ui | ✗ | ✗ | ✗ | ✓ | ✓ | ✗ | ✓ | ✓ |
| hooks | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ |
| services | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ | ✗ |
| i18n | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ |
| lib | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ |

Production code never imports `src/test` or `*.test.*`. Enforced by `eslint-plugin-boundaries`
in `eslint.config.mjs`; `import/no-cycle` forbids cycles.

## Conventions

- File and folder names are kebab-case (`use-file-upload.ts`, `address-step.tsx`); exported
  components are PascalCase, hooks `useX`.
- No barrel `index.ts` files; import the module directly through `@/`.
- shadcn primitives are edited in place for design tokens (44 px touch targets, semantic Alert
  variants); generic components compose them, never fork them.
- Colors, spacing, radius and shadows come from the tokens in `src/app/globals.css`; no literal
  hex values in components.
- User-facing text goes through `t()`; add the key to `src/i18n/dictionaries/en.ts` and the
  matching translation to `pt-br.ts` (the type makes a missing key a compile error).
- Validation messages are i18n keys (`errors.*`) produced by the Zod schemas in
  `src/lib/validation`.
- Every UI component the flow uses and every KYC step has colocated stories
  (`foo.stories.tsx`). KYC stories wrap the component with `withFlow()` from
  `src/test/story-flow.tsx`. `src/stories.test.tsx` renders all stories with axe, and its
  `REQUIRED` list names the files that must have stories.
- Third-party code loaded at runtime (the MediaPipe bundle in `src/services/face-tracker.ts`) uses
  a pinned URL. Unit tests load a fixture module through the URL parameter; E2E routes the URL to a
  stub in `e2e/fixtures/` (`fakeFaceTracker()` in `e2e/helpers.ts`).
- `public/sw.js` is plain JavaScript run by the browser, outside the bundler. Bump its `CACHE`
  version when its caching rules change; it is tested in `src/test/service-worker.test.ts`.

## Commands

`npm run lint` · `npm run typecheck` · `npm test` · `npm run test:coverage` · `npm run build` ·
`npm run test:e2e` · `npm run storybook` · `npm run build-storybook`
