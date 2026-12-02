# Contract: Draft Storage

Key: `localStorage["kyc-draft"]`. Other keys: `kyc-locale` (`"en" | "pt-BR"`) and `theme`
(written by next-themes: `"light" | "dark" | "system"`).

## Shape (version 1)

```json
{
  "version": 1,
  "updatedAt": "2026-12-01T12:00:00.000Z",
  "currentStep": 2,
  "completedSteps": [0, 1],
  "data": {
    "personal": {
      "fullName": "Maria Silva",
      "email": "maria@example.com",
      "phoneCountry": "BR",
      "phoneNumber": "11912345678",
      "birthDate": "1990-05-10",
      "country": "BR"
    },
    "address": {
      "street": "Av. Paulista, 1000",
      "city": "São Paulo",
      "state": "SP",
      "postalCode": "01310100"
    },
    "identity": {
      "documentType": "rg",
      "cpf": "52998224725",
      "documentNumber": "123456789"
    }
  }
}
```

## Rules

- Written 300 ms after the last change to any step's values or to the current step; partial step
  values (not yet saved with "Continue") are included so a reload restores what was typed.
- Never contains `File` objects, object URLs, the selfie or `acceptedTerms`.
- On load the value is parsed with a Zod schema; any parse failure or `version !== 1` deletes the
  key and starts fresh.
- On restore, a step whose required file is missing is not marked completed, and `currentStep` is
  clamped to the first incomplete step.
- Deleted on "Start over", "Discard draft" and successful submission.
- Every `localStorage` access is wrapped in try/catch; failures are silent and the flow keeps
  working in memory.
