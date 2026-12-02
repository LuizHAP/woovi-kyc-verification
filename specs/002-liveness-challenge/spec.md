# Feature Specification: Guided Liveness Challenge

**Feature Branch**: `002-liveness-challenge`

**Created**: 2026-12-02

**Status**: Draft

**Input**: User description: "Guided liveness challenge in the selfie step. When the camera is on, the person is guided by an on-video overlay (face oval that turns green when the face is placed well, instruction banner, 3-2-1 countdown, progress dots, time bar, head-turn meter) through 3 random challenges drawn from: blink, turn head left, turn head right, smile, open mouth. The timer only starts once the face sits in the oval; each challenge has 8 seconds; after each success the person must look straight again before the next one; a second face fails the check; a still photo or a photo on a screen fails because it cannot respond. Passing captures the selfie automatically for review (use this photo / retake). Failing shows the reason and lets the person try again. If face tracking cannot load (offline, unsupported browser), the person is told and uploads a photo instead, as today when the camera is blocked. Face tracking runs entirely in the browser (MediaPipe Face Landmarker loaded at runtime, pinned version); video frames never leave the device. All copy in English and Brazilian Portuguese, accessible (announced instructions, reduced motion respected). Documentation in English."

**Relation to 001**: this feature changes how the camera path of the selfie step (001, User
Story 4) produces a photo. The manual "Capture" button of 001 scenario US4-2 and FR-051 is replaced
by the liveness challenge below; the instructions, the upload fallback, turning the camera off and
the "selfie required" rule of 001 stay as they are.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Prove a live person is in front of the camera (Priority: P1)

On the selfie step, the person turns the camera on. An oval on the video shows where to put the
face, and a banner says what to do. Once the face sits in the oval, a short 3-2-1 countdown starts
and the person is asked to do three things in a random order (for example "Turn your head to the
left", "Blink", "Open your mouth"). Each success is confirmed on screen. After the third one, the
photo is taken automatically and shown for review.

**Why this priority**: a still photo of someone else is the cheapest way to fool a selfie check.
Asking for random movements that a photo cannot make is the core of this feature.

**Independent Test**: turn the camera on with a cooperative person in front of it, follow the three
prompts, and check that the selfie preview appears with "Use this photo" and "Retake".

**Acceptance Scenarios**:

1. **Given** the camera on and no face in the oval, **When** the video is shown, **Then** the
   banner reads "Place your face inside the oval" and no timer runs.
2. **Given** a face that is too small, too large or off-center, **When** it is detected, **Then**
   the oval turns amber and the banner reads "Move closer", "Move back a little" or "Center your
   face in the oval".
3. **Given** the face well placed, **When** it stays in the oval for a moment, **Then** the oval
   turns green and a 3-2-1 countdown is shown; leaving the oval during the countdown returns to
   positioning.
4. **Given** the countdown is over, **When** the first challenge starts, **Then** the banner shows
   its instruction with an icon, a time bar shows the 8 seconds left and progress dots show 1 of 3.
5. **Given** a head-turn challenge, **When** it is active, **Then** a meter shows the current head
   position and the target zone.
6. **Given** a challenge done, **When** it is recognized, **Then** a check mark is shown and the
   banner asks the person to look straight at the camera before the next challenge starts.
7. **Given** the three challenges done, **When** the last one is recognized, **Then** a photo is
   taken from the camera and shown with "Use this photo" and "Retake".
8. **Given** the preview, **When** the person chooses "Retake", **Then** a new set of three random
   challenges starts from positioning.

---

### User Story 2 - A photo or a second person cannot pass (Priority: P1)

Someone holds a printed photo, or a photo on a phone screen, in front of the camera. The face is
found and the countdown runs, but the photo cannot blink, turn or smile, so the time runs out and
the check fails with the reason. The same happens if a second face appears.

**Why this priority**: this is the attack the feature exists to stop.

**Independent Test**: point the camera at a still image of a face and check that the first
challenge times out with the reason shown, and that no selfie is produced.

**Acceptance Scenarios**:

1. **Given** a still image of a face in the oval, **When** a challenge's 8 seconds run out,
   **Then** the check fails with "Time ran out on: <challenge>" and no photo is taken.
2. **Given** a challenge in progress, **When** a second face is detected, **Then** the check fails
   with "More than one face in view".
3. **Given** eyes kept closed (a photo with closed eyes), **When** the blink challenge is active,
   **Then** it is not counted; a blink is closing and opening the eyes.
4. **Given** a head-turn challenge, **When** the head turns the other way, **Then** it is not
   counted.
5. **Given** a failed check, **When** it is shown, **Then** a "Try again" action starts a new set of
   random challenges.

---

### User Story 3 - Fall back to an upload when face tracking is not available (Priority: P2)

The face tracking cannot start (no connection to download it, or a browser that cannot run it).
The person is told the live check is not available on this device and uploads a photo instead,
exactly like when the camera is blocked.

**Why this priority**: the flow must stay completable, but this is the exception path.

**Independent Test**: block the face tracking download, turn the camera on, and check the message
and the upload field.

**Acceptance Scenarios**:

1. **Given** the face tracking fails to load, **When** the camera is turned on, **Then** the camera
   is turned off, a warning "Live check unavailable" explains the situation and the upload field is
   shown.
2. **Given** a photo uploaded this way, **When** the person continues, **Then** the selfie is saved
   with its source marked as an upload, as in 001.

---

### Edge Cases

- The person leaves the step during a challenge: the camera and the face tracking stop (001
  FR-053).
- The face leaves the oval during a challenge: the challenge clock keeps running; the movement is
  only counted while a face is detected.
- The camera starts but the face tracking is still downloading: the banner reads "Loading the live
  check…" and no timer runs.
- Reduced motion is preferred: icon animations and the check mark transition are turned off.
- A screen reader user: each new instruction is announced once in a polite live region; the
  overlay itself is decorative.
- Phones in portrait: the overlay scales with the video and the banner text stays readable at
  320 px.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-100**: With the camera on, the system MUST draw a face guide (oval) over the video, an
  instruction banner, progress for the challenges and the time left for the current challenge.
- **FR-101**: The system MUST track the face in each video frame on the device; video frames MUST
  NOT be sent anywhere.
- **FR-102**: The face is "well placed" when exactly one face is found, centered in the oval
  (within 15% horizontally and 18% vertically of the oval center) and its width is between 25% and
  85% of the visible video width. The banner MUST say which of these is wrong.
- **FR-103**: The challenge clock MUST NOT start until the face has been well placed for 0.6 s,
  followed by a 3-second countdown; leaving the oval during the countdown MUST return to
  positioning.
- **FR-104**: The system MUST draw 3 different challenges at random from: blink, turn head left,
  turn head right, smile, open mouth.
- **FR-105**: Each challenge MUST be completed within 8 seconds or the check fails with the
  challenge named in the reason.
- **FR-106**: A blink MUST be the eyes closing and then opening; a head turn MUST be in the
  requested direction, as seen in the mirrored preview.
- **FR-107**: After each challenge, the next MUST NOT start until the person looks straight at the
  camera with a neutral face, within the same 8 seconds.
- **FR-108**: More than one face at any point MUST fail the check.
- **FR-109**: Passing all challenges MUST take the photo from the camera automatically and show the
  preview with "Use this photo" and "Retake"; "Retake" MUST start a new random set.
- **FR-110**: A failed check MUST show the reason and a "Try again" action that starts a new random
  set.
- **FR-111**: If the face tracking cannot load, the system MUST turn the camera off, show "Live
  check unavailable" with an explanation and offer the upload, as in 001 FR-052.
- **FR-112**: Each new instruction MUST be announced to assistive technology once; the overlay
  MUST be hidden from it.
- **FR-113**: Overlay animations MUST be disabled when the person prefers reduced motion.
- **FR-114**: All new text MUST exist in English and Brazilian Portuguese.
- **FR-115**: The face tracking code and model MUST be pinned to an exact version and only be
  downloaded when the camera is turned on.

### Key Entities

- **Liveness session**: the sequence of 3 challenges, the current phase (positioning, countdown,
  challenge, look straight, passed, failed), the index of the current challenge, the time left and
  the failure reason.
- **Face reading**: per video frame, the number of faces, the face position and size, the head
  turn, and how closed the eyes are, how much the person smiles and how open the mouth is.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-101**: A cooperative person completes the check in under 20 seconds from turning the camera
  on, on a laptop or phone camera.
- **SC-102**: 100% of attempts with a still image of a face (printed or on a screen) fail.
- **SC-103**: The flow stays completable when the face tracking cannot load (upload path).
- **SC-104**: The overlay passes the automated accessibility scan with zero serious or critical
  violations, in both themes.
- **SC-105**: The 100% coverage gate of 001 holds with the new code included.

## Assumptions

- This is a front-end check that raises the cost of an attack; the final liveness decision belongs
  to a backend or a specialized vendor (out of scope, as in 001).
- Real-time deepfakes and virtual camera injection are out of scope; they need signed capture from
  a vendor SDK.
- The face tracking model is downloaded from a public CDN on first use; offline, the upload path
  applies. Precaching it for offline use is out of scope.
- The photo upload fallback is not liveness-checked; the selfie source ("camera" or "upload") is
  already recorded and can be used by the backend to apply extra review.
- Thresholds (placement, 8 s, 3 challenges) are starting values; tuning with real devices is
  expected.
