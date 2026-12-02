"use client";

import { Check } from "lucide-react";
import { useTranslation } from "@/i18n/use-translation";
import { cn } from "@/lib/utils";
import { Progress } from "./progress";

export interface StepperStep {
  id: string;
  label: string;
}

export interface StepperProps {
  steps: readonly StepperStep[];
  currentStep: number;
  completedSteps: readonly number[];
  isStepReachable?: (index: number) => boolean;
  onStepClick?: (index: number) => void;
  className?: string;
}

export function Stepper({ steps, currentStep, completedSteps, isStepReachable = (i) => i < currentStep, onStepClick, className }: StepperProps) {
  const { t } = useTranslation();
  const total = steps.length;
  const progressLabel = t("stepper.label");

  return (
    <nav aria-label={progressLabel} className={className}>
      <div className="flex flex-col gap-2 md:hidden">
        <p className="flex items-baseline justify-between gap-3 text-xs font-medium">
          <span className="text-muted-foreground">{t("stepper.compact", { current: currentStep + 1, total })}</span>
          <span className="truncate text-foreground">{steps[currentStep]?.label}</span>
        </p>
        <Progress aria-label={progressLabel} value={((currentStep + 1) / total) * 100} />
      </div>

      <ol aria-label={progressLabel} className="hidden grid-cols-5 gap-2 md:grid">
        {steps.map((step, index) => {
          const isCurrent = index === currentStep;
          const isDone = completedSteps.includes(index) && !isCurrent;
          const clickable = !isCurrent && isStepReachable(index) && Boolean(onStepClick);
          const stateLabel = isCurrent ? t("stepper.current") : isDone ? t("stepper.completed") : t("stepper.upcoming");
          const content = (
            <>
              <span
                aria-hidden="true"
                className={cn(
                  "h-1 w-full rounded-full bg-muted transition-colors",
                  (isDone || isCurrent) && "bg-primary",
                )}
              />
              <span className={cn("flex items-center gap-1.5 text-xs font-medium", isCurrent ? "text-foreground" : "text-muted-foreground")}>
                {isDone && <Check aria-hidden="true" className="size-3.5 text-primary" />}
                {step.label}
                <span className="sr-only">, {stateLabel}</span>
              </span>
            </>
          );
          return (
            <li key={step.id} aria-current={isCurrent ? "step" : undefined}>
              {clickable ? (
                <button
                  type="button"
                  onClick={() => onStepClick?.(index)}
                  className="flex min-h-11 w-full flex-col items-start gap-2 rounded-sm pt-1 text-left hover:[&>span:last-child]:text-foreground"
                >
                  {content}
                </button>
              ) : (
                <div className="flex min-h-11 w-full flex-col items-start gap-2 pt-1">{content}</div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
