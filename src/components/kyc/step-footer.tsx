"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/i18n/use-translation";

export interface StepFooterProps {
  formId: string;
  primaryLabel: string;
  onBack?: () => void;
  busy?: boolean;
  busyLabel?: string;
  disabled?: boolean;
  secondaryAction?: ReactNode;
}

export function StepFooter({ formId, primaryLabel, onBack, busy = false, busyLabel, disabled = false, secondaryAction }: StepFooterProps) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-3 border-t pt-4 max-md:sticky max-md:bottom-0 max-md:z-10 max-md:-mx-4 max-md:-mb-5 max-md:rounded-b-lg max-md:bg-card max-md:px-4 max-md:pb-5 md:flex-row md:items-center md:justify-between">
      <div className="order-last md:order-first">{secondaryAction}</div>
      <div className="flex flex-col-reverse gap-3 md:flex-row">
        {onBack && (
          <Button type="button" variant="secondary" onClick={onBack} disabled={busy} className="w-full md:w-auto">
            <ArrowLeft aria-hidden="true" />
            {t("actions.back")}
          </Button>
        )}
        <Button type="submit" form={formId} disabled={busy || disabled} aria-busy={busy || undefined} className="h-12 w-full md:h-11 md:w-auto">
          {busy ? <Spinner aria-hidden="true" /> : null}
          {busy && busyLabel ? busyLabel : primaryLabel}
          {!busy && <ArrowRight aria-hidden="true" />}
        </Button>
      </div>
    </div>
  );
}
