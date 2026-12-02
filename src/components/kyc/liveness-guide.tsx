"use client";

import { ArrowLeft, ArrowRight, CircleCheck, CircleX, Eye, Laugh, LoaderCircle, ScanFace, Smile, ThumbsUp, Timer, type LucideIcon } from "lucide-react";
import type { TrackerStatus } from "@/hooks/use-liveness";
import { useTranslation } from "@/i18n/use-translation";
import { OVAL, STEP_TIMEOUT_MS, YAW_LEFT, YAW_RIGHT, type ChallengeKind, type FaceReading, type LivenessState, type Placement } from "@/lib/liveness";
import { cn } from "@/lib/utils";

const CHALLENGE_ICONS: Record<ChallengeKind, LucideIcon> = { blink: Eye, left: ArrowLeft, right: ArrowRight, smile: Smile, mouth: Laugh };
const PLACEMENT_KEYS: Record<Placement, string> = {
  none: "none",
  many: "none",
  far: "far",
  near: "near",
  "off-center": "offCenter",
  ok: "ok",
};

interface LivenessGuideProps {
  status: TrackerStatus;
  state: LivenessState | null;
  reading: FaceReading | null;
}

type Translate = ReturnType<typeof useTranslation>["t"];

function instruction(status: TrackerStatus, state: LivenessState | null, t: Translate): [LucideIcon, string, string?] {
  if (status === "loading") return [LoaderCircle, t("liveness.loading")];
  if (!state) return [ScanFace, t("liveness.placement.none")];
  const challenge = state.challenges[state.index];
  switch (state.phase) {
    case "positioning":
      return [ScanFace, t(`liveness.placement.${PLACEMENT_KEYS[state.placement]}`)];
    case "countdown":
      return [Timer, t("liveness.getReady")];
    case "challenge": {
      const progress = t("liveness.progress", { current: state.index + 1, total: state.challenges.length });
      const text = t(`liveness.challenges.${challenge!}`);
      return [CHALLENGE_ICONS[challenge!], text, `${progress}: ${text}`];
    }
    case "reset":
      return [ThumbsUp, t("liveness.lookStraight")];
    case "passed":
      return [CircleCheck, t("liveness.passed")];
    case "failed": {
      const failure = state.failure!;
      return [CircleX, t(`liveness.failure.${failure.reason}`, failure.reason === "timeout" ? { challenge: t(`liveness.challenges.${failure.challenge}`) } : undefined)];
    }
  }
}

export function LivenessGuide({ status, state, reading }: LivenessGuideProps) {
  const { t } = useTranslation();
  const [Icon, text, announcement = text] = instruction(status, state, t);
  const challenge = state?.phase === "challenge" ? state.challenges[state.index] : undefined;
  const turning = challenge === "left" || challenge === "right";
  const tone = !state || state.placement === "none" ? "default" : state.placement === "ok" ? "success" : "warning";

  return (
    <>
      <div data-testid="liveness-overlay" aria-hidden="true" className="pointer-events-none absolute inset-0 text-white">
        <div
          data-testid="liveness-oval"
          data-tone={tone}
          className={cn(
            "absolute -translate-x-1/2 rounded-[50%] border-[3px] shadow-[0_0_0_9999px_rgba(0,0,0,0.35)] transition-colors motion-reduce:transition-none",
            tone === "default" && "border-dashed border-white/80",
            tone === "warning" && "border-warning",
            tone === "success" && "border-success",
          )}
          style={{ left: "50%", top: `${(OVAL.centerY - OVAL.height / 2) * 100}%`, width: `${OVAL.width * 100}%`, height: `${OVAL.height * 100}%` }}
        />
        <div className="absolute inset-x-2 top-2 flex items-center justify-center gap-2 rounded-lg bg-black/65 px-3 py-2 text-center text-sm font-semibold sm:text-base">
          <Icon className={cn("size-6 shrink-0", status === "loading" ? "motion-safe:animate-spin" : "motion-safe:animate-pulse")} />
          <span>{text}</span>
        </div>
        {state?.phase === "countdown" && (
          <div className="absolute inset-0 flex items-center justify-center text-7xl font-bold [text-shadow:0_2px_12px_rgba(0,0,0,0.6)]">{state.countdown}</div>
        )}
        {state?.phase === "reset" && (
          <div data-testid="liveness-check" className="absolute inset-0 flex items-center justify-center motion-safe:animate-in motion-safe:zoom-in-50">
            <CircleCheck className="size-24 text-success drop-shadow-lg" />
          </div>
        )}
        {turning && (
          <div data-testid="liveness-yaw" className="absolute inset-x-[15%] bottom-12 h-3 rounded-full bg-white/25">
            <div
              data-testid="liveness-yaw-target"
              className="absolute inset-y-0 rounded-full bg-success/70"
              style={challenge === "left" ? { left: "0%", width: `${YAW_LEFT * 100}%` } : { left: `${YAW_RIGHT * 100}%`, width: `${(1 - YAW_RIGHT) * 100}%` }}
            />
            <div className="absolute inset-y-[-4px] left-1/2 w-0.5 bg-white" />
            <div
              data-testid="liveness-yaw-head"
              className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_3px_rgba(0,0,0,0.45)]"
              style={{ left: `${Math.min(1, Math.max(0, reading?.face?.yaw ?? 0.5)) * 100}%` }}
            />
          </div>
        )}
        {state && (
          <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2">
            {state.challenges.map((kind, i) => {
              const dot = i < state.index ? "done" : i === state.index && state.phase === "challenge" ? "current" : "todo";
              return (
                <span
                  key={kind}
                  data-testid="liveness-dot"
                  data-state={dot}
                  className={cn("size-3 rounded-full", dot === "done" ? "bg-success" : dot === "current" ? "bg-white" : "bg-white/35")}
                />
              );
            })}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-2 bg-white/20">
          <div
            data-testid="liveness-time"
            className="h-full bg-warning"
            style={{ width: `${state?.remainingMs == null ? 0 : (state.remainingMs / STEP_TIMEOUT_MS) * 100}%` }}
          />
        </div>
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
