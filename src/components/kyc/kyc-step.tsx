"use client";

import type { FormEventHandler, ReactNode } from "react";
import { useMultiStepForm } from "@/components/kyc/use-multi-step-form";
import { useTranslation } from "@/i18n/use-translation";
import { STEP_KEYS, stepIndex, type StepKey } from "@/lib/kyc";
import { ErrorSummary } from "./error-summary";
import { FlowActions } from "./flow-actions";
import { StepFooter } from "./step-footer";
import { StepShell } from "./step-shell";

export interface KycStepProps {
  step: StepKey;
  onSubmit: FormEventHandler<HTMLFormElement>;
  showErrorSummary?: boolean;
  primaryLabel?: string;
  busy?: boolean;
  busyLabel?: string;
  disabled?: boolean;
  secondaryAction?: ReactNode;
  beforeForm?: ReactNode;
  children: ReactNode;
}

export function KycStep({
  step,
  onSubmit,
  showErrorSummary = false,
  primaryLabel,
  busy,
  busyLabel,
  disabled,
  secondaryAction,
  beforeForm,
  children,
}: KycStepProps) {
  const { t } = useTranslation();
  const { state, back } = useMultiStepForm();
  const index = stepIndex(step);
  const total = STEP_KEYS.length;
  const title = t(`steps.${step}.title`);
  const formId = `${step}-form`;
  const label = primaryLabel ?? (state.returnToReview ? t("actions.saveAndReturn") : t("actions.continue"));

  return (
    <StepShell
      stepNumber={index + 1}
      totalSteps={total}
      title={title}
      eyebrow={t("stepper.compact", { current: index + 1, total })}
      description={t(`steps.${step}.description`)}
      footer={
        <StepFooter
          formId={formId}
          primaryLabel={label}
          onBack={index > 0 ? back : undefined}
          busy={busy}
          busyLabel={busyLabel}
          disabled={disabled}
          secondaryAction={secondaryAction ?? <FlowActions />}
        />
      }
    >
      {beforeForm}
      <ErrorSummary visible={showErrorSummary} />
      <form id={formId} noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
        {children}
      </form>
    </StepShell>
  );
}
