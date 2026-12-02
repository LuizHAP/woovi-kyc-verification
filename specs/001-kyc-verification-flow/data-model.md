# Data Model: KYC Verification Flow

All entities live in the browser. Validation messages are i18n keys (`errors.*`), translated at
render time. Text values are trimmed before validation.

## PersonalInfo (step 1)

| Field | Type | Rules | Error key |
|-------|------|-------|-----------|
| `fullName` | string | required; 3–100 chars; ≥ 2 words (split on whitespace) | `required`, `fullName.length`, `fullName.words` |
| `email` | string | required; RFC-lite email (`z.email()`); not registered (async, FR-012) | `required`, `email.invalid`, `email.taken` |
| `phoneCountry` | ISO alpha-2 | required; default `BR` | `required` |
| `phoneNumber` | string (digits) | required; `isValidPhoneNumber(number, phoneCountry)`; ≤ 15 digits incl. calling code | `required`, `phone.invalid` |
| `birthDate` | `YYYY-MM-DD` | required; valid date; 1900-01-01 ≤ date ≤ today; age ≥ 18 (see Age rule) | `required`, `birthDate.invalid`, `birthDate.underage` |
| `country` | ISO alpha-2 | required; in the country list | `required` |

**Age rule**: age = today.year − birth.year, minus 1 if today's (month, day) is before the birth
(month, day). A 29 Feb birth compares as 1 Mar in non-leap years. Accepted when age ≥ 18.

## Address (step 2)

| Field | Type | Rules | Error key |
|-------|------|-------|-----------|
| `street` | string | required; 3–120 chars | `required`, `street.length` |
| `city` | string | required; 2–80 chars | `required`, `city.length` |
| `state` | string | required; when `country = BR`, one of the 27 UFs; else 2–80 chars | `required`, `state.invalid` |
| `postalCode` | string | required; `BR`: 8 digits (`00000-000`); else `/^[A-Za-z0-9][A-Za-z0-9 -]{1,8}[A-Za-z0-9]$/` (3–10) | `required`, `postalCode.cep`, `postalCode.invalid` |
| `proofOfAddress` | AttachedFile | required; PDF/JPG/PNG; ≤ 5 MB | `file.required`, `file.type`, `file.size` |

`country` comes from PersonalInfo; the schema is built by `addressSchema(country)`.

## Identity (step 3)

| Field | Type | Rules | Error key |
|-------|------|-------|-----------|
| `documentType` | `"passport" \| "drivers_license" \| "rg"` | required | `required` |
| `cpf` | string (11 digits) | required; not all-equal digits; both check digits valid | `required`, `cpf.invalid` |
| `documentNumber` | string | passport `/^[A-Za-z0-9]{6,9}$/`; drivers_license `/^\d{11}$/`; rg `/^[A-Za-z0-9]{5,14}$/` (punctuation stripped) | `required`, `documentNumber.invalid` |
| `documentFront` | AttachedFile | required | `file.required`, `file.type`, `file.size` |
| `documentBack` | AttachedFile \| null | required for `drivers_license` and `rg`; ignored and dropped for `passport` | `file.required`, ... |

**CPF check digits**: for d1, multiply the first 9 digits by weights 10..2, sum, `r = sum % 11`,
`d1 = r < 2 ? 0 : 11 − r`; for d2, the first 10 digits by weights 11..2, same formula.

## Selfie (step 4)

| Field | Type | Rules | Error key |
|-------|------|-------|-----------|
| `selfie` | AttachedFile | required; from camera (JPEG) or upload (JPG/PNG ≤ 5 MB) | `selfie.required` |
| `selfieSource` | `"camera" \| "upload"` | set with the selfie | — |

## Review (step 5)

| Field | Type | Rules | Error key |
|-------|------|-------|-----------|
| `acceptedTerms` | boolean | must be `true` to submit; never persisted | `terms.required` |

## AttachedFile

| Field | Type | Notes |
|-------|------|-------|
| `file` | `File` | in memory only |
| `name` | string | original name |
| `size` | number | bytes |
| `kind` | `"pdf" \| "jpeg" \| "png"` | from the byte signature |

Previews are not stored on the value: `ObjectUrlImage` creates the object URL when the `<img>`
mounts and revokes it in the ref cleanup, so no URL outlives the element that shows it.

## KycFlowState (reducer)

```text
{
  currentStep: 0..4,
  completedSteps: (0..4)[],       // sorted, no duplicates (an array keeps the state serializable)
  returnToReview: boolean,        // true when a step was opened from Review → Edit
  data: { personal?, address?, identity?, selfie? },   // validated values saved with "Continue"
  pending: { personal?, address?, identity? },         // text typed but not yet saved (draft source)
  status: "editing" | "submitting" | "submitted" | "failed",
  receipt: { referenceNumber, submittedAt } | null,
  draftRestored: boolean,
  revision: number                // bumped on RESET, CLEAR_STEP, RESTORE_DRAFT; keys the step form so it remounts
}
```

### Transitions

| Action | From | Effect |
|--------|------|--------|
| `SAVE_STEP(step, values)` | editing/failed | stores values, marks step completed, drops that step's `pending` |
| `UPDATE_PENDING(step, values)` | editing/failed | stores the text typed so far for the draft; steps report it on every change |
| `NEXT` | editing | `currentStep + 1`, or `4` when `returnToReview` (then clears it) |
| `BACK` | editing | `currentStep − 1` (min 0) |
| `GO_TO_STEP(n)` | editing | allowed when `n ≤ currentStep` or every step before `n` is completed |
| `EDIT_FROM_REVIEW(n)` | editing at 4 | `currentStep = n`, `returnToReview = true` |
| `CLEAR_STEP` | editing | removes current step's data, pending text and completion; `revision + 1` |
| `RESET` | any but submitting | initial state with `revision + 1` |
| `SUBMIT_START` | editing/failed at 4 | `status = submitting` (ignored if already submitting) |
| `SUBMIT_SUCCESS(receipt)` | submitting | `status = submitted`, receipt stored |
| `SUBMIT_FAILURE` | submitting | `status = failed`, data kept |
| `RESTORE_DRAFT(draft)` | editing, nothing completed | text data + step restored; file fields left empty; steps whose files are missing are not completed; `revision + 1` |
| `DISMISS_DRAFT_NOTICE` | any | hides the "Draft restored" notice |

While `status` is `submitting`, every action except `SUBMIT_SUCCESS` and `SUBMIT_FAILURE` is
ignored, so nothing can change the data under an in-flight submission.

Step forms start from `{ ...empty, ...data[step], ...pending[step] }`: text typed but not saved
wins over the last saved values, and files come from `data`.

## Draft (persisted)

See [contracts/draft-storage.md](./contracts/draft-storage.md).
