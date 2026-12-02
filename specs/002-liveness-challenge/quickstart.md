# Quickstart: Guided Liveness Challenge

Prerequisites and commands are the same as 001 (`npm install`, `npm run dev`,
`npx playwright install chromium webkit`).

| ID | Scenario | How | Expected |
|----|----------|-----|----------|
| L1 | Cooperative person passes | Selfie step → Enable camera → follow the three prompts | Oval turns green, 3-2-1, each prompt gets a ✓, preview with "Use this photo" / "Retake" |
| L2 | Still photo fails | Hold a printed photo or a phone photo in front of the camera | Countdown runs, first prompt times out: "Time ran out on: …", no preview |
| L3 | Retake | From the preview, choose Retake | New prompts start from "Place your face inside the oval" |
| L4 | Second face | Bring a second person into view during a prompt | Fails with "More than one face in view" |
| L5 | Tracker unavailable | DevTools → block `cdn.jsdelivr.net`, then Enable camera | Camera off, "Live check unavailable", upload field shown; uploading continues the flow |
| L6 | Screen reader | VoiceOver on, run L1 | Each instruction is read once; the overlay is not read |
| L7 | Reduced motion | OS setting on, run L1 | No icon animation, no check mark transition |
| L8 | Portuguese | Switch to Português, run L1 | Every overlay text in Portuguese |
| L9 | Automated | `npm run test:coverage` and `npm run test:e2e` | Green, coverage 100%; e2e covers L1 (stub), L2 (stub), L5 |
