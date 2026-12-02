---
name: component-organization
description: Where new React code goes in this Next.js KYC app and how to add a component, hook, step or rule without breaking the import boundaries. Use before creating or moving any file under src/.
---

# Component organization

Rules distilled from alan2207/bulletproof-react (project structure, one-way imports, no barrels,
kebab-case; MIT), the `boundaries-architect` skill shipped with javierbrea/eslint-plugin-boundaries
(MIT) and vercel-labs/agent-skills `composition-patterns` (MIT), adapted to this repo. The
authoritative matrix is in `AGENTS.md`; `eslint.config.mjs` enforces it.

## Decide where it goes

1. Pure logic with no React (a rule, a formatter, a type)? → `src/lib/…` (validation in
   `src/lib/validation`, formatting in `src/lib/format`). Test it with plain unit tests.
2. A React hook that knows nothing about the KYC flow state? → `src/hooks/use-<name>.ts`.
   If it needs `useMultiStepForm` or the reducer, it belongs in `src/components/kyc/`.
3. A visual building block with no KYC knowledge (could ship in another app)? →
   `src/components/ui/<name>.tsx`. It may use `t()` but receives domain data through props.
4. A field or piece shared by several steps (country field, phone field, error summary)? →
   `src/components/kyc/` (fields in `src/components/kyc/fields/`).
5. A whole step? → `src/components/kyc/steps/<name>-step.tsx`, wrapped in `<KycStep>`; register
   it in `kyc-flow.tsx`. Steps never import each other: share through `src/components/kyc/`.
6. App chrome (header, toggles)? → `src/components/layout/`.
7. A simulated backend call? → `src/services/`; UI reaches it through a hook, components may
   import only its types.

## Recipe: add a step field end to end (test-first)

1. Add the rule and its `errors.*` key to the schema in `src/lib/validation/<step>.ts`; write
   the failing case in its `.test.ts` first.
2. Add copy to `src/i18n/dictionaries/en.ts` and `pt-br.ts`.
3. Write the failing component test in `src/components/kyc/steps/<step>.test.tsx` (query by role
   and accessible name, assert what the person sees).
4. Render the field through `<FormField>` (label, help, error, ARIA wiring come with it).
5. `npm run lint && npm run typecheck && npm test`.

## Checklist before finishing

- [ ] File and folder names are kebab-case; no `index.ts` barrels.
- [ ] `npm run lint` shows no `boundaries/*`, `import/no-cycle` or `check-file/*` errors.
- [ ] No literal colors or spacing outside the tokens; touch targets ≥ 44 px.
- [ ] Every new string exists in both dictionaries.
- [ ] Each new behavior has a test that fails without the change.
