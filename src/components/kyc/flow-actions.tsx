"use client";

import { Eraser, RotateCcw } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useTranslation } from "@/i18n/use-translation";
import { clearDraft } from "@/lib/draft";
import { LAST_STEP } from "@/lib/kyc";
import { useMultiStepForm } from "./use-multi-step-form";

export function FlowActions() {
  const { t } = useTranslation();
  const { state, clearStep, reset } = useMultiStepForm();
  const disabled = state.status === "submitting";

  return (
    <div className="flex flex-wrap items-center gap-1 max-md:-mb-2 max-md:justify-center">
      {state.currentStep !== LAST_STEP && (
        <ConfirmDialog
          trigger={
            <>
              <Eraser aria-hidden="true" />
              {t("actions.clearStep")}
            </>
          }
          title={t("confirm.clearStep.title")}
          description={t("confirm.clearStep.description")}
          confirmLabel={t("confirm.clearStep.confirm")}
          cancelLabel={t("actions.cancel")}
          onConfirm={clearStep}
          disabled={disabled}
        />
      )}
      <ConfirmDialog
        trigger={
          <>
            <RotateCcw aria-hidden="true" />
            {t("actions.startOver")}
          </>
        }
        title={t("confirm.startOver.title")}
        description={t("confirm.startOver.description")}
        confirmLabel={t("confirm.startOver.confirm")}
        cancelLabel={t("actions.cancel")}
        onConfirm={() => {
          clearDraft();
          reset();
        }}
        disabled={disabled}
      />
    </div>
  );
}
