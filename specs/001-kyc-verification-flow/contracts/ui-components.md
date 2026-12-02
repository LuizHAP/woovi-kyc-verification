# Contract: UI Component API

shadcn/ui primitives (`Button`, `Input`, `Label`, `Select`, `Checkbox`, `RadioGroup`, `Card`,
`Dialog`, `AlertDialog`, `Alert`, `Progress`, `Popover`, `Command`, `Badge`, `Separator`) keep
their upstream APIs. Project components below are the contract the KYC steps build on.

## FormField

Wraps a label, control, help text and error with the right ARIA wiring.

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `id` | string | required | control id; help/error ids derive from it |
| `label` | ReactNode | required | visible label |
| `required` | boolean | `false` | adds a visual marker; the control gets `aria-required` |
| `description` | ReactNode | — | help text, linked by `aria-describedby` |
| `error` | string | — | translated message; sets `aria-invalid`, linked by `aria-describedby` (no `role="alert"`: the step's error summary is the single live announcement, so screen readers do not hear every field at once) |
| `status` | ReactNode | — | polite live text under the control (e.g. email check) |
| `children` | `(props: { id, "aria-describedby", "aria-invalid", "aria-required" }) => ReactNode` | required | render prop for the control |

## FileUpload

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `id` | string | required | |
| `label` | ReactNode | required | |
| `accept` | `FileKind[]` | `["pdf","jpeg","png"]` | validated by signature |
| `maxSizeBytes` | number | `5 * 1024 * 1024` | |
| `value` | `AttachedFile \| null` | `null` | controlled |
| `onChange` | `(file: AttachedFile \| null) => void` | required | `null` on removal |
| `error` | string | — | external (form) error, shown with internal validation errors |
| `description` | ReactNode | — | e.g. "PDF, JPG or PNG, up to 5 MB" |

Behavior: click/Enter/Space opens the picker; drag over shows the drop state; dropping several
files keeps the first and shows a notice; accepted image shows a thumbnail, PDF an icon; "Remove"
and "Replace" actions; all messages announced through the field error.

## Stepper

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `steps` | `{ id: string; label: string }[]` | required | |
| `currentStep` | number | required | |
| `completedSteps` | `readonly number[]` | required | |
| `isStepReachable` | `(index: number) => boolean` | `i < currentStep` | |
| `onStepClick` | `(index: number) => void` | — | only reachable steps are buttons |

Below `md`: "Step X of N" + step label + `Progress`. From `md`: an ordered list with
`aria-current="step"` on the current item, a check icon on completed items.

## StepShell

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `stepNumber` | number | required | heading id is `step-{n}-title` |
| `title` | string | required | rendered as `h2` with `tabIndex={-1}` |
| `eyebrow` | string | — | "Step X of 5", shown from `md` |
| `description` | ReactNode | — | |
| `children` | ReactNode | required | the step form |
| `footer` | ReactNode | — | Back / Clear step / Start over / Continue actions |

Each step is a different component, so the shell remounts on every step change. Focus and the
"Step X of 5: Title" announcement therefore live in `KycFlow` (which stays mounted), not here.

## KycStep

Composes `StepShell`, `ErrorSummary`, the `<form id="{step}-form">` and `StepFooter`. The primary
label is "Continue", or "Save and return to review" when the step was opened from Review.
`secondaryAction` defaults to `FlowActions` (Clear step, Start over).

## Combobox

Searchable single select (Popover + Command) used for the country list; filtering is ours
(`filterCountries`, accent-insensitive), so `cmdk` filtering is off.

## ObjectUrlImage

`<img>` for a `Blob`; the object URL is created in a ref callback and revoked in its cleanup.

## ConfirmDialog

| Prop | Type | Default | Notes |
|------|------|---------|-------|
| `trigger` | ReactNode | required | |
| `title` | string | required | |
| `description` | string | required | |
| `confirmLabel` | string | required | destructive button |
| `cancelLabel` | string | required | |
| `onConfirm` | `() => void` | required | |
| `disabled` | boolean | `false` | disables the trigger |

## LivenessGuide

Added by 002 (guided liveness challenge): the overlay drawn on the selfie camera. Props `{ status, state, reading }`; contract in
[002 contracts/liveness.md](../../002-liveness-challenge/contracts/liveness.md).

## Hooks

| Hook | Signature | Returns |
|------|-----------|---------|
| `useMultiStepForm` (components/kyc) | `()` | `{ state, dispatch, completeStep, next, back, goTo, editFromReview, clearStep, reset, isStepReachable }` |
| `useDebouncedValue` | `<T>(value: T, delayMs: number)` | `T` |
| `useEmailAvailability` | `(email: string)` | `{ status: "idle" \| "checking" \| "available" \| "taken" \| "error", waitForResult }` |
| `useFileUpload` | `({ accept, maxSizeBytes, onChange })` | `{ isDragging, error, inputRef, open, handleFiles, dropzoneProps }` |
| `useCamera` | `()` | `{ status: "idle" \| "starting" \| "live" \| "denied" \| "unavailable" \| "busy", attachVideo, start, stop, capture }` (`attachVideo` is a callback ref; the name avoids the React Compiler treating the whole object as a ref) |
| `useLiveness` | `({ video, active, onPassed, random? })` | `{ status: "idle" \| "loading" \| "ready" \| "unavailable", state, reading, restart }`; added by 002, see [its contract](../../002-liveness-challenge/contracts/liveness.md) |
| `useSubmitVerification` | `()` | `(data) => Promise<VerificationReceipt>`; aborts the pending call on unmount |
| `useDraftPersistence` (components/kyc) | `()` | restores on mount, saves 300 ms after changes, deletes after submission |
| `useReportPending` (components/kyc) | `(step, subscribe, pick)` | reports a step's typed text through `UPDATE_PENDING` |
| `useStepFocus` | `(stepKey, targetId)` | focuses `#targetId` when `stepKey` changes (not on first render) |
| `useTranslation` | `()` | `{ t, locale, setLocale }` |
| `useServiceWorker` | `(url: string, enabled: boolean)` | registers `url` at scope `/` when enabled and supported; a failed registration is ignored |

## Live documentation (Storybook)

Every component above that the flow uses has colocated stories (`button.stories.tsx` next to
`button.tsx`) with an auto-generated Docs page and props table: run `npm run storybook`, or open
the deployed build linked from the README. KYC parts render inside a `KycFlowProvider` decorator
(`src/test/story-flow.tsx`) with fixture data, so each step can be seen empty, filled and in its
error or busy states. The toolbar switches theme and language. `src/stories.test.tsx` renders every
story in Vitest and runs axe-core on it, so a broken or inaccessible story fails `npm test`.
