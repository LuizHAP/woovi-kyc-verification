# Contract: Simulated Services

Both services run in the browser (`src/services`). Latency is artificial; every call honors an
`AbortSignal` by rejecting with a `DOMException` named `AbortError`.

## checkEmailAvailability

```ts
type EmailAvailability = { available: boolean };

function checkEmailAvailability(
  email: string,
  options?: { signal?: AbortSignal; delayMs?: number } // delayMs default 400
): Promise<EmailAvailability>;
```

| Input (case-insensitive) | Result |
|--------------------------|--------|
| `taken@example.com` | `{ available: false }` |
| `*@registered.example` | `{ available: false }` |
| `*@error.example` | rejects with `Error("EMAIL_CHECK_FAILED")` |
| anything else | `{ available: true }` |

Caller rules (`useEmailAvailability`): only called for a syntactically valid email, 500 ms after
the last change; a newer value aborts the previous request. States:
`idle | checking | available | taken | error`. `error` never blocks the advance (spec edge case).

## submitVerification

```ts
type VerificationPayload = {
  personal: PersonalInfo;
  address: Omit<Address, "proofOfAddress"> & { proofOfAddress: FileMeta };
  identity: Omit<Identity, "documentFront" | "documentBack"> & {
    documentFront: FileMeta;
    documentBack: FileMeta | null;
  };
  selfie: FileMeta & { source: "camera" | "upload" };
  acceptedTerms: true;
};
type FileMeta = { name: string; size: number; kind: "pdf" | "jpeg" | "png" };
type VerificationReceipt = { referenceNumber: string; submittedAt: string }; // ISO 8601

function submitVerification(
  payload: VerificationPayload,
  options?: { signal?: AbortSignal; delayMs?: number } // delayMs default 1200
): Promise<VerificationReceipt>;
```

| Condition | Result |
|-----------|--------|
| `personal.fullName` starts with `Fail` | rejects with `Error("SUBMISSION_FAILED")` |
| otherwise | resolves; `referenceNumber` matches `/^KYC-[A-Z0-9]{8}$/` |

Only file metadata is passed: file bytes never leave the component tree (Principle VII).
