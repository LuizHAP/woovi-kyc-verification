# Quickstart: KYC Verification Flow

## Prerequisites

- Node.js 22 LTS or newer, npm 10+
- For E2E: `npx playwright install chromium webkit`

## Setup and run

```bash
npm install
npm run dev            # http://localhost:3000
```

## Quality gates

```bash
npm run lint
npm run typecheck      # tsc (TypeScript 7)
npm run test           # Vitest, watch off
npm run test:coverage  # fails under 80% on src/lib, src/hooks, src/components/kyc
npm run build
npm run test:e2e       # Playwright: desktop Chromium + mobile WebKit (390 px)
```

## Test data

| Purpose | Value |
|---------|-------|
| Valid CPF | `529.982.247-25` |
| Invalid CPF | `123.456.789-00`, `111.111.111-11` |
| Registered email | `taken@example.com`, `anyone@registered.example` |
| Email check failure | `anyone@error.example` |
| Submission failure | full name starting with `Fail` (e.g. `Fail Test`) |
| Valid BR phone | `11 91234-5678` with +55 |
| Valid CEP | `01310-100` |
| Files | any real PDF/JPG/PNG ≤ 5 MB; a renamed `.txt` → `.png` to test signature check |

## Validation scenarios

| # | Scenario | Steps | Expected |
|---|----------|-------|----------|
| Q1 | Required fields (US1-1) | Step 1 → Continue with nothing filled | All five errors shown, focus on Full name, still Step 1 |
| Q2 | Underage (US1-3) | Birth date = today − 17 years | "You must be at least 18 years old" |
| Q3 | Registered email (US1-4) | Type `taken@example.com`, wait | "Checking…" then "This email is already registered" |
| Q4 | Navigation (US1-5/6) | Valid step 1 → Continue → Back | Step 2 heading focused, then step 1 values intact |
| Q5 | Upload rules (US2-1..4) | Attach 1 MB PNG; 6 MB PDF; `.docx`; drag a JPG | Preview; size error; type error; drop highlight + accepted |
| Q6 | CEP and UF (US2-5/6) | Country BR, CEP `01310100`; then country US | Mask `01310-100`, UF select; free-text state for US |
| Q7 | Document rules (US3) | RG → front+back; Passport → front only; CPF `123.456.789-00` | Conditional uploads; "Enter a valid CPF" |
| Q8 | Selfie (US4) | Enable camera → Capture → Retake → Use this photo; deny permission | Live preview, capture, fallback upload offered on deny |
| Q9 | Review and edit (US5-1/2) | On Review click Edit on Address, change city, Save | Back on Review with new city; CPF shown `***.982.247-**` |
| Q10 | Submit (US5-3..6) | Submit without terms; accept + submit; repeat with name `Fail Test` | Terms error; loading then reference `KYC-XXXXXXXX`; error + Try again with data intact |
| Q11 | Draft (US6) | Fill step 1 partially, reload; Discard draft; Start over | Values restored + notice; cleared; back to step 1 after confirm |
| Q12 | Theme and language (US7) | Toggle theme; switch to Português; reload | Dark theme and PT-BR persist |
| Q13 | Responsive (FR-084) | DevTools at 320, 768, 1024, 1440, 1920 px | No horizontal scroll, compact stepper < 768 px |
| Q14 | Keyboard only (SC-003) | Complete the flow with Tab/Shift+Tab/Enter/Space/Arrows | Every control reachable, focus visible |
| Q15 | Lighthouse (SC-004) | `npm run build && npm start`, Lighthouse a11y on `/` | ≥ 90 |
| Q16 | Install and offline (US8) | Production build in Chrome: open `/`, check the install icon in the address bar; DevTools → Application → Service workers shows `sw.js` activated; Network → Offline, reload | Install offered as "KYC Verify" with the shield icon; step 1 and the draft appear offline |
| Q17 | Component docs (FR-092..094) | `npm run storybook`; open each story; switch Theme and Language in the toolbar; open the Accessibility panel | Every component and step listed with a Docs page and props table; theme and language switch live; no a11y violations |

References: rules in [data-model.md](./data-model.md), services in
[contracts/services.md](./contracts/services.md), draft in
[contracts/draft-storage.md](./contracts/draft-storage.md).
