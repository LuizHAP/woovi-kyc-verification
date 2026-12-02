# Data Model: Guided Liveness Challenge

## FaceReading (per video frame)

| Field | Type | Meaning |
|-------|------|---------|
| faces | number | Faces found (0, 1, 2…). Other fields only when exactly 1 |
| cx, cy | number 0..1 | Face box center in the mirrored preview |
| width | number 0..1 | Face box width as a share of the video width |
| yaw | number 0..1 | 0 = turned to the person's left on screen, 0.5 = straight, 1 = right |
| blink | number 0..1 | How closed the more open eye is |
| smile | number 0..1 | Smile score |
| jaw | number 0..1 | How open the mouth is |

## Placement

`none | many | far | near | off-center | ok`, derived from a reading (thresholds in research L3).

## ChallengeKind

`blink | left | right | smile | mouth`. Three different kinds are drawn per session.

## LivenessState (snapshot after each frame)

| Field | Type | Notes |
|-------|------|-------|
| phase | `positioning | countdown | challenge | reset | passed | failed` | |
| challenges | ChallengeKind[] | The drawn sequence, length 3 |
| index | number | Challenges completed so far |
| placement | Placement | Of the last reading |
| countdown | number \| null | 3, 2, 1 during `countdown` |
| remainingMs | number \| null | During `challenge` and `reset` |
| failure | `{ reason: "timeout", challenge } \| { reason: "multipleFaces" } \| { reason: "notNeutral" } \| null` | Only when `failed` |

## Transitions

```text
positioning --(ok for 600 ms)--> countdown --(ok for 3 s)--> challenge
countdown --(placement ≠ ok)--> positioning
challenge --(movement recognized, more left)--> reset --(ok + neutral)--> challenge
challenge --(movement recognized, last one)--> passed
challenge --(8 s)--> failed(timeout)      reset --(8 s)--> failed(notNeutral)
any active phase --(faces > 1)--> failed(multipleFaces)
```

`passed` and `failed` are terminal; "Retake" / "Try again" create a new session.
