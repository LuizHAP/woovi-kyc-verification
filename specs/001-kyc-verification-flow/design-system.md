# Design System: KYC Verify

**Feature**: `001-kyc-verification-flow`
**Created**: 2026-12-01
**Status**: Source of truth for the UI build. `src/app/globals.css` copies the CSS block in
section 7 verbatim.

## 1. Sources

The design was made in two private Claude artifacts before any code. They are kept here as the
record of where the tokens came from; everything needed to build or review the UI is in this file,
`src/app/globals.css` and Storybook.

| Artifact | Link (private) | What it holds |
|---|---|---|
| Design system | https://claude.ai/artifact/43vqPmQV9naRjMv1rupaoh | Tokens (light and dark), type scale, spacing, radius, shadows, brand book, component guidelines and live previews (Button, Field, FileUpload, Stepper, Alert) |
| Screen design | https://claude.ai/artifact/5KeXLyXi6BRSJRoxY8JEYN | 13 artboards: every step on desktop (1440px) and mobile (390px), upload states, one dark-mode screen, success screen. The design system is installed on this canvas (`designSystems` record, tokens copied to `project/ds/kycverify/tokens.json`) |

Both artifacts are private to the owner until shared from their Share menu.

Artboards on the screen design:

| Artboard | Viewport | State shown |
|---|---|---|
| Desktop · Step 1 Personal info | 1440 | Email "Checking availability…" (async), date of birth "You must be 18 or older." |
| Mobile · Step 1 | 390 | Errors after Continue: error summary alert, three invalid fields, focus on the first |
| Desktop · Step 2 Address | 1440 | Brazil: State as UF select, CEP mask, proof of address accepted |
| Mobile · Step 2 | 390 | "Draft restored" warning with Discard draft, empty dropzone |
| Upload states | 1000 | Empty, dragging over, error (size), accepted |
| Desktop · Step 3 Identity | 1440 | RG selected, valid CPF, front accepted, back empty |
| Mobile · Step 3 (dark) | 390 | Dark theme, invalid CPF error, radio cards stacked |
| Desktop · Step 4 Selfie | 1440 | Live camera with oval guide, tips, Continue disabled until a photo is confirmed |
| Mobile · Step 4 | 390 | Camera blocked: warning, how to enable, Try again, upload fallback |
| Desktop · Step 5 Review | 1440 | Summary cards with Edit, masked CPF and RG, terms checked, Submitting… |
| Mobile · Step 5 | 390 | Terms not accepted error, sticky Submit |
| Desktop · Success / Mobile · Success | 1440 / 390 | Protocol number with Copy, draft deleted note, Start a new verification |

## 2. Color tokens

All values are hex. Role tokens follow shadcn/ui naming so the generated components pick them up
unchanged. Every text pair meets WCAG AA 4.5:1 and every control border and focus ring meets 3:1 in
both themes (checked with the WCAG relative-luminance formula).

### 2.1 Role tokens

| Token | Light | Dark | Usage |
|---|---|---|---|
| `background` | `#f6f8f8` | `#0c1113` | Page background |
| `foreground` | `#101416` | `#eef2f3` | Primary text and icons |
| `card` | `#ffffff` | `#151b1e` | Step card, summary cards, dialogs |
| `card-foreground` | `#101416` | `#eef2f3` | Text on card |
| `popover` | `#ffffff` | `#151b1e` | Select menus, combobox list, tooltips |
| `popover-foreground` | `#101416` | `#eef2f3` | Text on popover |
| `primary` | `#0b7d71` | `#3fc9b4` | The one forward action per screen, active/completed stepper, links |
| `primary-foreground` | `#ffffff` | `#04201c` | Text on primary |
| `secondary` | `#e4eaf3` | `#263246` | Back, Retake, Try again |
| `secondary-foreground` | `#32405d` | `#dbe4f0` | Text on secondary |
| `muted` | `#eceff0` | `#1e2629` | Dropzone idle fill, progress track, protocol box |
| `muted-foreground` | `#535d63` | `#9ba6ac` | Help text, placeholders, captions |
| `accent` | `#e6f7f3` | `#12302c` | Ghost hover, dropzone drag-over, selected radio card |
| `accent-foreground` | `#0f504a` | `#a3eee0` | Text on accent |
| `destructive` | `#c52222` | `#f47272` | Error text, invalid borders, destructive confirm |
| `destructive-foreground` | `#ffffff` | `#2a0707` | Text on destructive |
| `destructive-soft` | `#fdeeee` | `#2f1414` | Error alert background |
| `success` | `#15803d` | `#4ad37e` | Accepted file, valid CPF, success icon |
| `success-foreground` | `#ffffff` | `#04230f` | Text on success |
| `success-soft` | `#ebf8ef` | `#0f2a1b` | Success alert and success icon background |
| `warning` | `#a64b06` | `#f2b544` | Draft restored, camera blocked, email check unavailable |
| `warning-foreground` | `#ffffff` | `#2b1a02` | Text on warning |
| `warning-soft` | `#fdf5e7` | `#2d2210` | Warning alert background |
| `info` | `#1d5fd6` | `#6aa8f8` | Selfie tips, informational notes |
| `info-foreground` | `#ffffff` | `#05182f` | Text on info |
| `info-soft` | `#ebf2fd` | `#11223a` | Info alert background |
| `border` | `#dce1e3` | `#2a3439` | Card outlines, dividers (decorative only) |
| `input` | `#7f8a90` | `#66737a` | Form control borders (3:1) |
| `ring` | `#0b7d71` | `#3fc9b4` | Focus ring, 2px solid, 2px offset |

Status colors never stand alone: each carries an icon (check, circle-alert, triangle-alert, info)
and a word.

### 2.2 Palettes

| Step | Primary (teal) | Secondary (slate blue) | Neutral (cool gray) |
|---|---|---|---|
| 50 | `#effcf9` | `#f3f6fa` | `#f6f8f8` |
| 100 | `#c9f5ec` | `#e4eaf3` | `#eceff0` |
| 200 | `#94e9d9` | `#cbd6e7` | `#dce1e3` |
| 300 | `#57d5c1` | `#a4b7d3` | `#c1c8cb` |
| 400 | `#27b9a6` | `#7792ba` | `#959fa4` |
| 500 | `#109b8b` | `#5674a3` | `#6b767c` |
| 600 | `#0b7d71` | `#445c88` | `#535d63` |
| 700 | `#0d645b` | `#394b6f` | `#424a4f` |
| 800 | `#0f504a` | `#32405d` | `#2c3236` |
| 900 | `#11423e` | `#2d384f` | `#1b2023` |
| 950 | | | `#101416` |

Palettes are for fills and illustration. UI text always uses role tokens.

## 3. Typography

Font: **Geist** (sans) and **Geist Mono**, loaded with `next/font/google` (`Geist`, `Geist_Mono`),
exposed as `--font-geist-sans` and `--font-geist-mono`.

| Style | Size / line height | Weight | Tracking | Tailwind | Used for |
|---|---|---|---|---|---|
| display | 36/40 (30/36 below 768px) | 600 | -0.02em | `text-[30px]/[36px] md:text-4xl font-semibold tracking-tight` | Success title |
| h1 | 28/34 (24/30 below 768px) | 600 | -0.015em | `text-2xl md:text-[28px]/[34px] font-semibold tracking-tight` | Step title (focus target) |
| h2 | 20/28 | 600 | -0.01em | `text-xl font-semibold` | Summary card titles, dialog titles |
| h3 | 16/24 | 600 | 0 | `text-base font-semibold` | Upload group titles |
| body | 16/24 | 400 | 0 | `text-base` | Copy, input values (16px stops iOS zoom) |
| body-sm | 14/20 | 400 | 0 | `text-sm` | Help and error text |
| label | 14/20 | 500 | 0 | `text-sm font-medium` | Labels, buttons |
| caption | 12/16 | 500 | 0.01em | `text-xs font-medium` | Eyebrow "Step 2 of 5", stepper labels, file sizes |
| mono | 14/20 | 500 | 0 | `font-mono text-sm font-medium` | Masked CPF/document, protocol (16/24 on success) |

## 4. Spacing, radius, size, elevation

Spacing uses Tailwind's default 4px scale (`--spacing: 0.25rem`).

| Token | Value | Tailwind | Usage |
|---|---|---|---|
| space-1 | 4px | `1` | Icon to text in badges |
| space-2 | 8px | `2` | Label to control, icon to label in buttons |
| space-3 | 12px | `3` | Input horizontal padding, footer button gap |
| space-4 | 16px | `4` | Mobile gutter and card padding, field-row gap |
| space-5 | 20px | `5` | Gap between fields |
| space-6 | 24px | `6` | Tablet card padding, gap between groups |
| space-8 | 32px | `8` | Desktop card padding, stepper to card |
| space-10 | 40px | `10` | Header to stepper on desktop |
| space-12 | 48px | `12` | Desktop top padding |
| space-16 | 64px | `16` | Success screen rhythm |

| Radius | Value | Tailwind | Usage |
|---|---|---|---|
| radius-sm | 8px | `rounded-sm` | Badges, small chips, thumbnails |
| radius-md | 10px | `rounded-md` | Inputs, buttons, selects |
| radius-lg | 12px (`--radius`) | `rounded-lg` | Cards, dropzones, alerts, radio cards |
| radius-xl | 16px | `rounded-xl` | Camera frame |
| radius-full | 9999px | `rounded-full` | Progress bar, avatar, status icon circles |

Checkboxes use 6px (`rounded-[6px]`), the shadcn default.

| Size | Value | Usage |
|---|---|---|
| size-touch | 44px | Minimum height/width of every interactive element (`min-h-11`, `size-11`) |
| size-control-lg | 48px | Mobile footer primary button (`h-12`) |
| size-content | 720px | Max step card width (`max-w-[720px]`) |

| Shadow | Light | Dark | Usage |
|---|---|---|---|
| shadow-sm | `0 1px 2px 0 rgba(16,20,22,0.06)` | `0 1px 2px 0 rgba(0,0,0,0.40)` | Inputs, outline buttons |
| shadow-md | `0 4px 12px -2px rgba(16,20,22,0.08), 0 2px 4px -2px rgba(16,20,22,0.06)` | `0 4px 12px -2px rgba(0,0,0,0.50), 0 2px 4px -2px rgba(0,0,0,0.40)` | Step card, summary cards |
| shadow-lg | `0 16px 40px -12px rgba(16,20,22,0.18)` | `0 16px 40px -12px rgba(0,0,0,0.65)` | Dialogs, popovers |

## 5. Motion and accessibility rules

- Step change: content fades and slides 12px, 200ms ease-out. Alerts and field errors fade in
  over 150ms. Nothing exceeds 250ms.
- `prefers-reduced-motion: reduce`: no slide, no spinner rotation faster than 2.4s.
- Focus: `outline: 2px solid var(--ring); outline-offset: 2px` on `:focus-visible`
  (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`).
- Every interactive element is at least 44 × 44px; icon-only buttons have `aria-label`.
- Step change moves focus to the step `h1` (`tabIndex={-1}`) and announces "Step 2 of 5,
  Address" in a polite live region.
- Field errors: `aria-invalid`, `aria-describedby` to the error, alert icon plus text. The form-level
  error summary on submit uses `role="alert"`.
- Icons: lucide-react (shadcn default), 20px in controls, 16px inline, stroke 1.75–2.

## 6. Layout per screen

### Breakpoints

| Name | Range | Tailwind |
|---|---|---|
| Mobile | 320–767px | default |
| Tablet | 768–1023px | `md:` (48rem) |
| Desktop | 1024px+ | `lg:` (64rem) |

### Shell

- Header: `bg-card border-b`, height 60px on mobile, 64px from `md`; horizontal padding 16 / 24 /
  48px. Left: brand mark (28px `bg-primary` square, `rounded-sm`, check icon) + "KYC Verify" in
  `text-base font-semibold`. Right: language segmented control (EN | PT-BR, `aria-pressed`, labels
  shorten to EN | PT below 768px) and the theme icon button (moon in light, sun in dark).
- Main column: full width with 16px gutters on mobile; 24px gutters on tablet; centered
  `max-w-[720px]` on desktop with `pt-12`.
- Progress: below 768px a row "Step X of 5" (caption, muted) + step name (caption, foreground) and
  a 6px `Progress` bar. From 768px the 5-segment stepper (`grid-cols-5 gap-2`, 4px bars, caption
  labels, check icon on done steps, `aria-current="step"`), with 32px gap to the card.
- Step card: `bg-card border rounded-lg shadow-md`; padding 20px 16px (mobile), 24px (tablet),
  32px (desktop); inner gap 24px (desktop) / 20px (mobile). Header block: eyebrow "Step X of 5"
  (desktop only, mobile shows it in the progress row), `h1`, lead paragraph in `muted-foreground`.
- Fields: stacked with 20px gap; label to control 8px; help/error under the control. Two-column
  rows (`md:grid-cols-2 gap-4`) only from 768px: phone + date of birth, city + state, CPF +
  document number, front + back uploads.
- Footer (tablet/desktop): inside the card, `border-t pt-2`, "Clear step" ghost on the left, Back
  (secondary) and Continue (primary, arrow-right icon) on the right. Step 1 has no Back.
- Footer (mobile): one slim action bar sticky to the viewport bottom, `bg-card border-t`, padding
  12px 16px, at most 80px tall. Back (`secondary`, natural width) and the primary button (fills the
  rest) share one row, both at least 48px tall; a long primary label ("Save and return to review",
  "Salvar e voltar à revisão") wraps to two lines instead of overflowing at 320px. "Clear step" and
  "Start over" are not pinned: they follow the bar, centered, at the end of the card. Below 768px
  the page has `scroll-padding-bottom: 6rem`, so a field that receives focus never ends up behind
  the bar (WCAG 2.4.11).
- Privacy line under the card: lock icon + "Your answers are saved on this device only." in
  `text-sm text-muted-foreground`, centered.

### Per step

| Screen | Layout notes |
|---|---|
| Step 1 | Full name, Email (async status line under it), Phone (country-code select 112px + input) and Date of birth in a 2-col row, Country (combobox with search). After a failed Continue, an error alert summarizing the count sits above the fields. |
| Step 2 | Street, City + State (UF select for Brazil, text otherwise), CEP (half width on desktop), Proof of address: label, help line, then FileUpload (dropzone or file row + "File accepted"). Draft restored warning alert sits above the card with a "Discard draft" link button. |
| Step 3 | Document type as three radio cards (`grid-cols-3` desktop, stacked mobile, 56px min height, selected = `accent` fill + 2px `primary` border). CPF + number row. `h3` "Photos of your RG" + help, then Front/Back uploads side by side (back hidden for Passport). |
| Step 4 | Desktop: `grid-cols-[360px_1fr] gap-6`; left the camera (360×400, `rounded-xl`, `bg-neutral-900`, dashed oval guide 190×250, "Live" chip top-left, hint chip bottom), "Take photo" primary full width, "Upload a photo instead" link button; right the info alert + 4-item checklist + "The camera turns off when you leave this step." Mobile stacks. After capture the preview replaces the video with "Use this photo" (primary) and "Retake" (secondary). Camera blocked: warning alert, numbered steps, Try again (secondary, full width), "or" divider, upload dropzone (JPG/PNG). Continue stays disabled until a photo is confirmed. Amended by 002: there is no "Take photo" button; the `LivenessGuide` overlay (oval dashed white → amber when misplaced → `success` when placed, black/65 instruction banner, 3-2-1 countdown, head-turn meter, progress dots, `warning` time bar) runs three random challenges and the preview appears when they pass; a failed check shows "Try again" (primary); when face tracking cannot load, a warning alert "Live check unavailable" and the upload dropzone replace the camera. |
| Step 5 | Title block outside the cards. One card per section (`p-6 md:px-8`), `h2` + outline "Edit" button (pencil icon), `dl` in 2 columns (1 column on mobile). CPF and document number in `font-mono`, masked. Selfie card: 64px round thumbnail. Terms checkbox (44px row) with links opening a Dialog. Submit: primary "Submit verification"; while sending, spinner + "Submitting…", every footer button disabled. |
| Success | Centered card `max-w-[560px]`, `pt-24` desktop; 72px success circle (`bg-success-soft text-success`), display title "You're all set!", lead paragraph, protocol box (`bg-muted rounded-lg`, caption label + mono 16px value, Copy outline button), muted "Your draft was deleted from this device.", secondary "Start a new verification". |

### Button variants per action

| Action | Variant | Size |
|---|---|---|
| Continue, Submit verification, Take photo, Use this photo | `default` (primary) | `default` (44px); at least 48px tall in the mobile action bar, filling the row next to Back |
| Back, Retake, Try again, Start a new verification | `secondary` | `default` |
| Edit (review), Copy, Replace file | `outline` | `default` |
| Clear step, Start over, Discard draft trigger | `ghost` | `default` |
| Confirm "Start over" / "Clear step" inside AlertDialog | `destructive` | `default` |
| Theme toggle, remove file | `ghost` | `icon` (44×44) |
| Upload a photo instead, Discard draft | `link` | `default` |

## 7. `src/app/globals.css` (Tailwind v4 + shadcn/ui)

```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace;

  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-destructive-soft: var(--destructive-soft);
  --color-success: var(--success);
  --color-success-foreground: var(--success-foreground);
  --color-success-soft: var(--success-soft);
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
  --color-warning-soft: var(--warning-soft);
  --color-info: var(--info);
  --color-info-foreground: var(--info-foreground);
  --color-info-soft: var(--info-soft);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);

  --color-primary-50: #effcf9;
  --color-primary-100: #c9f5ec;
  --color-primary-200: #94e9d9;
  --color-primary-300: #57d5c1;
  --color-primary-400: #27b9a6;
  --color-primary-500: #109b8b;
  --color-primary-600: #0b7d71;
  --color-primary-700: #0d645b;
  --color-primary-800: #0f504a;
  --color-primary-900: #11423e;
  --color-secondary-50: #f3f6fa;
  --color-secondary-100: #e4eaf3;
  --color-secondary-200: #cbd6e7;
  --color-secondary-300: #a4b7d3;
  --color-secondary-400: #7792ba;
  --color-secondary-500: #5674a3;
  --color-secondary-600: #445c88;
  --color-secondary-700: #394b6f;
  --color-secondary-800: #32405d;
  --color-secondary-900: #2d384f;
  --color-neutral-50: #f6f8f8;
  --color-neutral-100: #eceff0;
  --color-neutral-200: #dce1e3;
  --color-neutral-300: #c1c8cb;
  --color-neutral-400: #959fa4;
  --color-neutral-500: #6b767c;
  --color-neutral-600: #535d63;
  --color-neutral-700: #424a4f;
  --color-neutral-800: #2c3236;
  --color-neutral-900: #1b2023;
  --color-neutral-950: #101416;

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);

  --shadow-sm: var(--elevation-sm);
  --shadow-md: var(--elevation-md);
  --shadow-lg: var(--elevation-lg);
}

:root {
  --radius: 0.75rem;

  --background: #f6f8f8;
  --foreground: #101416;
  --card: #ffffff;
  --card-foreground: #101416;
  --popover: #ffffff;
  --popover-foreground: #101416;
  --primary: #0b7d71;
  --primary-foreground: #ffffff;
  --secondary: #e4eaf3;
  --secondary-foreground: #32405d;
  --muted: #eceff0;
  --muted-foreground: #535d63;
  --accent: #e6f7f3;
  --accent-foreground: #0f504a;
  --destructive: #c52222;
  --destructive-foreground: #ffffff;
  --destructive-soft: #fdeeee;
  --success: #15803d;
  --success-foreground: #ffffff;
  --success-soft: #ebf8ef;
  --warning: #a64b06;
  --warning-foreground: #ffffff;
  --warning-soft: #fdf5e7;
  --info: #1d5fd6;
  --info-foreground: #ffffff;
  --info-soft: #ebf2fd;
  --border: #dce1e3;
  --input: #7f8a90;
  --ring: #0b7d71;

  --elevation-sm: 0 1px 2px 0 rgba(16, 20, 22, 0.06);
  --elevation-md: 0 4px 12px -2px rgba(16, 20, 22, 0.08), 0 2px 4px -2px rgba(16, 20, 22, 0.06);
  --elevation-lg: 0 16px 40px -12px rgba(16, 20, 22, 0.18);
}

.dark {
  --background: #0c1113;
  --foreground: #eef2f3;
  --card: #151b1e;
  --card-foreground: #eef2f3;
  --popover: #151b1e;
  --popover-foreground: #eef2f3;
  --primary: #3fc9b4;
  --primary-foreground: #04201c;
  --secondary: #263246;
  --secondary-foreground: #dbe4f0;
  --muted: #1e2629;
  --muted-foreground: #9ba6ac;
  --accent: #12302c;
  --accent-foreground: #a3eee0;
  --destructive: #f47272;
  --destructive-foreground: #2a0707;
  --destructive-soft: #2f1414;
  --success: #4ad37e;
  --success-foreground: #04230f;
  --success-soft: #0f2a1b;
  --warning: #f2b544;
  --warning-foreground: #2b1a02;
  --warning-soft: #2d2210;
  --info: #6aa8f8;
  --info-foreground: #05182f;
  --info-soft: #11223a;
  --border: #2a3439;
  --input: #66737a;
  --ring: #3fc9b4;

  --elevation-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --elevation-md: 0 4px 12px -2px rgba(0, 0, 0, 0.5), 0 2px 4px -2px rgba(0, 0, 0, 0.4);
  --elevation-lg: 0 16px 40px -12px rgba(0, 0, 0, 0.65);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  html {
    color-scheme: light;
  }
  html.dark {
    color-scheme: dark;
  }
  body {
    @apply bg-background text-foreground font-sans antialiased;
  }
  :focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Notes for the build:

- shadcn/ui `components.json`: style `new-york`, `baseColor` irrelevant (overridden above),
  `cssVariables: true`, icon library `lucide`.
- The theme toggle sets the `dark` class on `<html>` (next-themes with `attribute="class"`,
  `defaultTheme="system"`, `enableSystem`). `@custom-variant dark` keys off that class.
- shadcn's default `Button` sizes are 36px (`h-9`); raise `default` to `h-11` and `icon` to
  `size-11`, and add `lg` as `h-12`, to meet the 44px touch target. Default `Input` height is also
  raised to `h-11`.
- `Alert` gets `success`, `warning` and `info` variants using the `-soft` background and the matching
  text token; `destructive` uses `destructive-soft`.
