"use client";

import { useEffect, useRef, useState } from "react";
import { Stepper } from "@/components/ui/stepper";
import { useStepFocus } from "@/hooks/use-step-focus";
import { useTranslation } from "@/i18n/use-translation";
import { STEP_KEYS } from "@/lib/kyc";
import type { FlowState } from "./flow-reducer";
import { DraftBanner } from "./draft-banner";
import { KycFlowProvider } from "./kyc-flow-provider";
import { AddressStep } from "./steps/address-step";
import { IdentityStep } from "./steps/identity-step";
import { PersonalInfoStep } from "./steps/personal-info-step";
import { ReviewStep } from "./steps/review-step";
import { stepHeadingId } from "./step-shell";
import { SelfieStep } from "./steps/selfie-step";
import { SuccessScreen } from "./success-screen";
import { useDraftPersistence } from "./use-draft-persistence";
import { useMultiStepForm } from "./use-multi-step-form";

const STEP_COMPONENTS = [PersonalInfoStep, AddressStep, IdentityStep, SelfieStep, ReviewStep] as const;

function useStepAnnouncement(step: number, message: string) {
  const [announcement, setAnnouncement] = useState("");
  const previous = useRef(step);

  useEffect(() => {
    if (previous.current === step) return;
    previous.current = step;
    setAnnouncement(message);
    const timer = setTimeout(() => setAnnouncement(""), 4000);
    return () => clearTimeout(timer);
  }, [step, message]);

  return announcement;
}

function KycFlowContent() {
  const { t } = useTranslation();
  const { state, goTo, isStepReachable } = useMultiStepForm();
  useDraftPersistence();
  const total = STEP_KEYS.length;
  const current = state.currentStep + 1;
  useStepFocus(state.currentStep, stepHeadingId(current));
  const announcement = useStepAnnouncement(state.currentStep, t("stepper.announce", { current, total, title: t(`steps.${STEP_KEYS[state.currentStep]}.title`) }));

  if (state.status === "submitted") return <SuccessScreen />;

  const CurrentStep = STEP_COMPONENTS[state.currentStep];
  const steps = STEP_KEYS.map((key) => ({ id: key, label: t(`steps.${key}.short`) }));

  return (
    <div className="flex flex-col gap-6">
      <Stepper
        steps={steps}
        currentStep={state.currentStep}
        completedSteps={state.completedSteps}
        isStepReachable={(index) => state.status !== "submitting" && isStepReachable(index)}
        onStepClick={(index) => goTo(index as (typeof state)["currentStep"])}
      />
      <div role="status" className="sr-only">
        {announcement}
      </div>
      <DraftBanner />
      <CurrentStep key={state.revision} />
    </div>
  );
}

export function KycFlow({ initialState }: { initialState?: FlowState }) {
  return (
    <KycFlowProvider initialState={initialState}>
      <KycFlowContent />
    </KycFlowProvider>
  );
}
