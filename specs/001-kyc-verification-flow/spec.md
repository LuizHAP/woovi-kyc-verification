# Feature Specification: KYC Verification Flow

**Feature Branch**: `001-kyc-verification-flow`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "KYC Verification System: a 5-step identity verification flow (Personal info; Address with proof of address; Identity with document type Passport/Driver's License/RG, CPF and front/back upload; live Selfie from the camera with instructions and upload fallback; Review with editing of any step, terms acceptance and final submission). Full requirements from the Woovi challenge: validations (email, phone, CPF, 18+, PDF/JPG/PNG files up to 5MB, required fields, async debounced 'email already registered' check), progress indication, persistence across steps, localStorage draft, step/form reset with confirmation, theme with dark mode, accessibility, responsive 320-1920px, drag and drop, i18n EN/PT-BR, subtle animations."

**Requirements source**: "Frontend Engineer Code Challenge - KYC Verification System"
(`woovibr/jobs`, `challenges/kyc-verification-system.md`).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Enter personal information and move through the flow (Priority: P1)

A person who needs to verify their identity opens the flow, sees which step they are on (1 of 5),
fills in full name, email, phone, date of birth and country of residence, gets immediate feedback on
invalid fields, and can only move forward once the step is valid.

**Why this priority**: it is the entry point of the flow and sets the navigation, progress and
validation patterns every other step reuses. On its own it already delivers a valid sign-up
capture.

**Independent Test**: open the flow, fill step 1 with valid and invalid data, and check the error
messages, the blocked advance and the arrival at step 2.

**Acceptance Scenarios**:

1. **Given** the flow open on step 1, **When** the person tries to continue with empty fields,
   **Then** each required field shows an error message, focus moves to the first invalid field and
   the step does not change.
2. **Given** the email `maria@` typed, **When** the field loses focus, **Then** "Enter a valid email
   address" appears.
3. **Given** a date of birth that makes the person 17 today, **When** they try to continue,
   **Then** "You must be at least 18 years old" appears and the advance is blocked.
4. **Given** the person types an already registered email, **When** they stop typing for 500 ms,
   **Then** the system checks the email, shows a "checking" indicator and then "This email is
   already registered".
5. **Given** all fields valid, **When** the person clicks "Continue", **Then** step 2 is shown, the
   progress indicator marks step 1 as completed and focus moves to the step 2 heading.
6. **Given** the person is on step 2, **When** they click "Back", **Then** step 1 reappears with
   every value previously entered.

---

### User Story 2 - Enter address and attach proof of address (Priority: P1)

The person enters street, city, state/province and postal code and attaches a proof of address
(PDF, JPG or PNG up to 5 MB) by clicking the upload area or dragging the file onto it.

**Why this priority**: proof of address is a KYC requirement and introduces the upload component
reused in steps 3 and 4.

**Independent Test**: with step 1 completed, attach valid and invalid files and check the preview,
the error messages and the advance.

**Acceptance Scenarios**:

1. **Given** step 2, **When** the person attaches a 1 MB PNG, **Then** the file shows with name,
   size and thumbnail, plus an action to remove it.
2. **Given** step 2, **When** the person attaches a 6 MB PDF, **Then** "The file must be 5 MB or
   smaller" appears and no file is accepted.
3. **Given** step 2, **When** the person attaches a `.docx` file, **Then** "Unsupported format.
   Upload a PDF, JPG or PNG" appears.
4. **Given** step 2, **When** the person drags a valid JPG over the upload area, **Then** the area
   shows a "drop here" highlight while dragging and accepts the file on drop.
5. **Given** the country of residence is Brazil, **When** the person types the postal code
   `01310100`, **Then** it displays as `01310-100` and is accepted; `0131` is rejected with
   "Enter a valid CEP".
6. **Given** the country of residence is Brazil, **When** step 2 is shown, **Then** state is a list
   of the 27 Brazilian states (UF); for any other country it is a free text field.

---

### User Story 3 - Verify the identity document (Priority: P1)

The person picks the document type (Passport, Driver's License or RG), enters the CPF and the
document number, and attaches the front and, for documents that have one, the back.

**Why this priority**: it is the core of identity verification.

**Independent Test**: with the previous steps valid, try each document type and check the
conditional fields and the CPF validation.

**Acceptance Scenarios**:

1. **Given** step 3, **When** the person picks "Passport", **Then** only the front upload (data
   page) is shown; picking "RG" or "Driver's License" shows front and back uploads, both required.
2. **Given** the CPF `123.456.789-00`, **When** the field loses focus, **Then** "Enter a valid
   CPF" appears (check digits do not match).
3. **Given** the CPF `11111111111`, **When** validated, **Then** it is rejected as invalid.
4. **Given** the person types `52998224725`, **When** typing, **Then** it displays as
   `529.982.247-25` and is accepted.
5. **Given** the person switched from "RG" to "Passport" with a back side attached, **When** they
   continue, **Then** the discarded back side is neither required nor submitted.

---

### User Story 4 - Take a live selfie (Priority: P2)

The person reads the instructions (whole face visible, good lighting, no sunglasses or cap),
allows camera access, frames the face inside a guide, captures the photo, checks the preview and can
retake it. With no camera, or with permission denied, they can upload a photo instead.

**Why this priority**: required to finish KYC, but it depends on device permissions and has an
upload alternative.

**Independent Test**: simulate camera available, camera denied and no camera, and check capture,
retake and fallback.

**Acceptance Scenarios**:

1. **Given** step 4, **When** shown, **Then** the selfie instructions appear before the camera is
   turned on, together with an "Enable camera" button.
2. **Given** camera access granted, **When** the person clicks "Capture", **Then** the captured
   image replaces the video and "Use this photo" and "Retake" appear.
3. **Given** camera permission denied, **When** the person tries to enable it, **Then** a message
   explains how to allow the camera and offers "Upload a photo" (JPG or PNG up to 5 MB).
4. **Given** the person leaves step 4, **When** the step changes, **Then** the camera is turned
   off.
5. **Given** no confirmed selfie, **When** the person tries to continue, **Then** "Take or upload a
   selfie to continue" appears.

---

### User Story 5 - Review, edit and submit (Priority: P1)

The person sees a summary of everything they entered, grouped by step, can edit any step and jump
straight back to the review, accepts the terms and submits. During submission they see a loading
state; at the end, a confirmation with a reference number. If submission fails, they can retry
without losing data.

**Why this priority**: without submission the flow delivers no outcome; it closes the MVP.

**Independent Test**: with every step valid, edit one step from the review, submit successfully,
and simulate a submission failure.

**Acceptance Scenarios**:

1. **Given** step 5, **When** shown, **Then** it lists the data from steps 1 to 3, the names of the
   attached files and the selfie thumbnail, with the CPF partially masked (`***.982.247-**`).
2. **Given** the review, **When** the person clicks "Edit" on the address block, **Then** step 2 is
   shown with its data and a "Save and return to review" button.
3. **Given** the terms not accepted, **When** the person clicks "Submit verification", **Then**
   "You must accept the terms to continue" appears and nothing is submitted.
4. **Given** the terms accepted, **When** the person submits, **Then** the button is disabled with
   a loading indicator until the response arrives, and submission cannot fire twice.
5. **Given** submission succeeded, **When** the response arrives, **Then** the success screen shows
   the reference number and the saved draft is deleted.
6. **Given** submission failed, **When** the error response arrives, **Then** an error message with
   "Try again" appears and all data stays filled in.

---

### User Story 6 - Draft auto-save and start over (Priority: P2)

Progress in text fields is saved automatically in the browser. On return, the person is told the
draft was restored and can discard it. The person can clear the current step or start the whole
flow over, always after confirming.

**Why this priority**: reduces abandonment, but the flow works without it.

**Independent Test**: fill step 1, reload the page and check the restore; use "Clear step" and
"Start over" with both confirm and cancel.

**Acceptance Scenarios**:

1. **Given** step 1 partially filled, **When** the page reloads, **Then** the fields come back
   filled, the person is on the same step and a "Draft restored" notice offers "Discard draft".
2. **Given** attached files, **When** the page reloads, **Then** files and selfie are not restored
   and the corresponding step asks for them again.
3. **Given** the person clicks "Clear step", **When** they confirm in the dialog, **Then** only the
   current step's fields are emptied; **When** they cancel, **Then** nothing changes.
4. **Given** the person clicks "Start over", **When** they confirm, **Then** all data and the draft
   are deleted and the flow returns to step 1.

---

### User Story 7 - Appearance and language (Priority: P3)

The person switches between light and dark themes and between English (default) and Brazilian
Portuguese. Both choices are remembered on the next visit.

**Why this priority**: a challenge bonus; it does not affect completing KYC.

**Independent Test**: switch theme and language on any step and reload the page.

**Acceptance Scenarios**:

1. **Given** the operating system in dark mode and no saved preference, **When** the flow opens,
   **Then** the dark theme is used.
2. **Given** the light theme, **When** the person activates the theme toggle, **Then** the
   interface switches to dark without losing data and the choice persists after reload.
3. **Given** English, **When** the person picks "Português", **Then** labels, instructions and
   validation messages already on screen switch to Portuguese.

### User Story 8 - Install the app and reopen it offline (Priority: P3)

The person installs KYC Verify on the phone or desktop home screen and opens it like an app, in
its own window. After the first visit, the flow still opens when the connection drops, and the
draft typed so far comes back.

**Why this priority**: a challenge bonus ("Progressive Web App: make it installable"); it does not
affect completing KYC.

**Independent Test**: open the production build once, check the browser's install option, then
go offline and reload.

**Acceptance Scenarios**:

1. **Given** a browser that supports installing web apps, **When** the person opens the flow,
   **Then** the browser offers to install "KYC Verify" with the app icon, and the installed app
   opens in a standalone window.
2. **Given** the flow was opened once with a connection, **When** the connection drops and the
   person reloads, **Then** step 1 (or the restored draft step) appears instead of the browser's
   offline page.
3. **Given** a new version is deployed, **When** the person opens the app with a connection,
   **Then** the new version is served (pages are fetched from the network first).

### Component documentation (developer-facing)

Reviewers and developers browse every reusable component and every step in isolation, in both
themes and both languages, with its props documented and its main states shown. This covers the
"Storybook for component documentation" nice-to-have and the "Component API documentation"
deliverable.

### Edge Cases

- Date of birth in the future or before 1900: rejected with "Enter a valid date of birth".
- A person turning 18 exactly today: accepted.
- Born on 29 February: adulthood counts from 1 March in non-leap years.
- Email check still running when "Continue" is clicked: the advance waits for the result.
- Email check service fails: the advance is not blocked and a notice says the email could not be
  checked right now.
- Two files dropped at once on an upload area: only the first is taken and the person is told.
- File with a valid extension but a different real type (e.g. a `.png` that is text): rejected.
- Country changed from Brazil to another country after state and CEP were filled: state and postal
  code are revalidated with the new country's rules.
- `localStorage` unavailable (private browsing, quota full): the flow works without a draft and
  shows no error.
- Draft saved in an old or corrupt format: ignored and deleted.
- Camera in use by another application: treated as unavailable, with upload fallback.
- 320 px wide screen: no horizontal scrolling; compact stepper.
- Jumping through the stepper to a future step that is not completed: not allowed.

## Requirements *(mandatory)*

### Functional Requirements

**Navigation and progress**

- **FR-001**: The system MUST present the flow in 5 steps in this order: Personal info, Address,
  Identity, Selfie, Review.
- **FR-002**: The system MUST show progress: below 768 px, "Step X of 5" with a progress bar; from
  768 px up, a stepper with each step's name and state (current, completed, upcoming).
- **FR-003**: The system MUST block the advance while the current step has invalid fields,
  showing every error and moving focus to the first invalid field.
- **FR-004**: The person MUST be able to go back to any previous step without losing data, through
  "Back" or the stepper; uncompleted future steps are not reachable through the stepper.
- **FR-005**: On step change, focus MUST move to the new step's heading and the change MUST be
  announced to assistive technologies.

**Step 1 - Personal info**

- **FR-010**: Full name is required, with at least two words and 3 to 100 characters.
- **FR-011**: Email is required and must be a valid format.
- **FR-012**: The system MUST check whether the email is already registered 500 ms after the last
  keystroke of a validly formatted email, showing a "checking" state and then the result.
- **FR-013**: Phone is required in international form: a country calling code (defaulting to
  +55, Brazil) and a number valid for that country's numbering plan, at most 15 digits in total;
  for Brazil, a valid area code (DDD) and 10 or 11 digits, displayed as `(11) 91234-5678`.
- **FR-014**: Date of birth is required; the person MUST be at least 18 years old today.
- **FR-015**: Country of residence is required, picked from a searchable list (autocomplete) of
  countries; Brazil is suggested first.

**Step 2 - Address**

- **FR-020**: Street and number, city, state/province and postal code are required.
- **FR-021**: For Brazil, state is one of the 27 UFs and postal code is an 8-digit CEP displayed as
  `00000-000`; for other countries, state is free text and postal code has 3 to 10 characters
  (letters, digits, space or hyphen).
- **FR-022**: Proof of address is required: one PDF, JPG or PNG file up to 5 MB.

**File upload (steps 2, 3 and 4)**

- **FR-030**: Every upload area MUST accept files through a file picker and through drag and drop,
  with a visual highlight while dragging.
- **FR-031**: The system MUST validate type (by file content, not only the extension) and size
  before accepting a file, with a specific message for each failure.
- **FR-032**: Accepted files MUST show name, size and a preview (thumbnail for images, an icon for
  PDF) and allow removal or replacement.

**Step 3 - Identity**

- **FR-040**: Document type is required: Passport, Driver's License or RG.
- **FR-041**: CPF is required for every document type, validated by its check digits and rejecting
  repeated-digit sequences; displayed as `000.000.000-00`.
- **FR-042**: Document number is required and validated per type: Passport 6 to 9 alphanumeric
  characters; Driver's License 11 digits; RG 5 to 14 alphanumeric characters.
- **FR-043**: Front upload is required for every type; back upload is shown and required only for
  Driver's License and RG.

**Step 4 - Selfie**

- **FR-050**: The system MUST show selfie instructions: whole face inside the frame, good lighting,
  no sunglasses, cap or mask, look at the camera.
- **FR-051**: With a camera available and allowed, the person MUST be able to see the live image
  with a framing guide, capture, check and retake.
- **FR-052**: With no camera or permission denied, the system MUST explain why and offer uploading
  a JPG or PNG photo up to 5 MB.
- **FR-053**: The camera MUST be turned off when leaving the step or confirming the photo.

**Step 5 - Review and submit**

- **FR-060**: The system MUST show a summary of every step, with CPF and document number partially
  masked.
- **FR-061**: Each summary block MUST have an "Edit" action that opens the matching step and allows
  returning straight to the review after saving.
- **FR-062**: Accepting the terms and conditions is required to submit; the terms text MUST be
  readable without leaving the flow.
- **FR-063**: Submission MUST show a loading state, block duplicate submission and, on success,
  show a reference number; on failure, show an error with "Try again" while keeping the data.

**Draft and reset**

- **FR-070**: The system MUST automatically save text fields and the current step in the browser
  on every change; files and selfie MUST NOT be saved.
- **FR-071**: When the flow reopens with an existing draft, the system MUST restore it and say so,
  with an option to discard it.
- **FR-072**: "Clear step" and "Start over" MUST ask for confirmation before deleting data.
- **FR-073**: After a successful submission, the draft MUST be deleted.

**Appearance, language and quality**

- **FR-080**: The system MUST offer light and dark themes, starting from the operating system
  preference, with a manual toggle remembered across visits.
- **FR-081**: The system MUST offer English (default) and Brazilian Portuguese, covering every text
  including validation messages, with the choice remembered across visits.
- **FR-082**: Every control MUST be keyboard operable, have an accessible name and a visible focus
  indicator; errors MUST be tied to their field and announced.
- **FR-083**: Interactive elements MUST have a touch area of at least 44×44 px.
- **FR-084**: The layout MUST work without horizontal scrolling from 320 px to 1920 px wide, with
  adaptations for mobile (up to 767 px), tablet (768–1023 px) and desktop (1024 px+).
- **FR-085**: Transitions between steps and states MUST be subtle (at most 250 ms) and disabled
  when the person prefers reduced motion.
- **FR-086**: Unexpected rendering errors MUST show a recovery screen with a reload option, without
  losing the draft.
- **FR-087**: Every field MUST have a visible label and, when the format is not obvious, an example
  or help text.

**Installable app and offline use**

- **FR-088**: The app MUST publish a web app manifest with the name "KYC Verify", a short name, a
  description, start URL `/`, standalone display, theme and background colors taken from the
  design tokens, and 192 px and 512 px PNG icons, one of them maskable.
- **FR-089**: The app MUST provide a 180 px Apple touch icon for the iOS home screen.
- **FR-090**: In production builds only, the app MUST register a service worker that keeps the
  flow available offline after the first visit: page requests go to the network first and fall
  back to the cached copy; hashed static assets are served from the cache first; caches from older
  versions are deleted when a new worker activates.
- **FR-091**: The service worker MUST cache only same-origin GET requests. Typed data, files and
  the selfie are never written to the cache.

**Component documentation**

- **FR-092**: Every generic component in `src/components/ui` that the flow uses, and every KYC
  step, MUST have Storybook stories that show its main states (for example default, error,
  disabled, loading) and an auto-generated props table.
- **FR-093**: Storybook MUST offer toolbar switches for light/dark theme and English/Portuguese,
  and use the same design tokens and fonts as the app.
- **FR-094**: Every story MUST render without errors and without accessibility violations, checked
  by the automated test suite.

### Key Entities

- **KYC verification**: the whole submission; groups personal info, address, identity, selfie,
  terms acceptance, current step and status (draft, submitting, submitted, failed).
- **Personal info**: full name, email, phone, date of birth, country of residence.
- **Address**: street, city, state/province, postal code, proof of address (file).
- **Identity**: document type, CPF, document number, front (file), back (file, conditional).
- **Selfie**: the captured or uploaded image and its source (camera or upload).
- **Attached file**: name, type, size, preview.
- **Draft**: a copy of the text fields and the current step, with a format version and the update
  time.
- **Submission receipt**: reference number and submission date/time.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A person with documents at hand completes the 5 steps in under 5 minutes.
- **SC-002**: 100% of the listed validation rules (email, phone, CPF, age, file type and size,
  required fields, already registered email) show a specific message next to the field.
- **SC-003**: The whole flow can be completed with the keyboard only.
- **SC-004**: Lighthouse accessibility score is 90 or more on every screen of the flow.
- **SC-005**: No screen has horizontal scrolling or clipped elements at 320, 768, 1024, 1440 and
  1920 px wide.
- **SC-006**: After a reload in the middle of the flow, 100% of the filled text fields are
  restored.
- **SC-007**: At least 80% of the rules, hooks and KYC components code is exercised by automated
  tests, and the main flow has an end-to-end test.
- **SC-008**: The browser console logs no errors or warnings during the whole flow.
- **SC-009**: The production URL meets Chrome's installability criteria (valid manifest, icons,
  standalone display) and, after one visit, step 1 appears when reloaded offline.
- **SC-010**: 100% of the stories render in the automated test suite with zero accessibility
  violations.

## Assumptions

- The main audience is Brazilian; that is why CPF is required for every document type, as the
  challenge asks ("ID Number / CPF"), even when the country of residence is not Brazil.
- There is no backend: the email availability check and the final submission are simulated in the
  browser with artificial latency. Emails at the `registered.example` domain and
  `taken@example.com` count as already registered; a full name starting with "Fail" simulates a
  submission error, so the error path can be demonstrated.
- No data or file leaves the browser; "submitting" only generates a local reference number.
- The terms and conditions text is placeholder copy shown in a dialog.
- Face detection is out of scope: the selfie frame is a visual guide only.
- The country list follows ISO 3166-1, with names localized to the active language.
- CNPJ validation does not apply, since the flow is for individuals.
- PWA and Storybook are out of scope; component documentation lives in the feature artifacts.
