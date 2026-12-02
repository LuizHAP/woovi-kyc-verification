"use client";

import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { createLivenessSession, drawChallenges, type FaceReading, type LivenessState } from "@/lib/liveness";
import { loadFaceTracker, type FaceTracker } from "@/services/face-tracker";

export type TrackerStatus = "idle" | "loading" | "ready" | "unavailable";

interface UseLivenessOptions {
  video: HTMLVideoElement | null;
  active: boolean;
  onPassed: () => void;
  random?: () => number;
}

export function useLiveness({ video, active, onPassed, random = Math.random }: UseLivenessOptions) {
  const [tracker, setTracker] = useState<FaceTracker | null>(null);
  const [failedToLoad, setFailedToLoad] = useState(false);
  const [state, setState] = useState<LivenessState | null>(null);
  const [reading, setReading] = useState<FaceReading | null>(null);
  const [round, setRound] = useState(0);
  const passed = useEffectEvent(onPassed);
  const draw = useEffectEvent(() => drawChallenges(random));

  useEffect(() => {
    if (!active || tracker || failedToLoad) return;
    let cancelled = false;
    loadFaceTracker().then(
      (loaded) => (cancelled ? loaded.close() : setTracker(loaded)),
      () => {
        if (!cancelled) setFailedToLoad(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [active, tracker, failedToLoad]);

  useEffect(() => () => tracker?.close(), [tracker]);

  useEffect(() => {
    if (!active || !tracker || !video) return;
    const session = createLivenessSession(draw(), performance.now());
    let frame = 0;
    let last = -Infinity;
    const tick = (time: number) => {
      // detectForVideo rejects timestamps that do not increase.
      last = time > last ? time : last + 1;
      const next = tracker.read(video, last);
      const snapshot = session.update(next, last);
      setReading(next);
      setState(snapshot);
      if (snapshot.phase === "passed") passed();
      else if (snapshot.phase !== "failed") frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      setState(null);
      setReading(null);
    };
  }, [active, tracker, video, round]);

  const restart = useCallback(() => setRound((value) => value + 1), []);
  const status: TrackerStatus = tracker ? "ready" : failedToLoad ? "unavailable" : active ? "loading" : "idle";

  return { status, state, reading, restart };
}
