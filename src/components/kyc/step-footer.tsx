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
    // On phones the wrapper dissolves so the action bar is a direct child of the card and can stick
    // to the bottom of the screen; the secondary actions follow the bar in normal flow.
    <div className="max-md:contents md:flex md:items-center md:justify-between md:gap-3 md:border-t md:pt-4">
      <div className="max-md:order-last">{secondaryAction}</div>
      <div className="flex gap-3 max-md:sticky max-md:bottom-0 max-md:z-10 max-md:-mx-4 max-md:border-t max-md:bg-card max-md:px-4 max-md:py-3">
        {onBack && (
          <Button type="button" variant="secondary" onClick={onBack} disabled={busy} className="h-auto min-h-12 shrink-0 md:min-h-11">
            <ArrowLeft aria-hidden="true" />
            {t("actions.back")}
          </Button>
        )}
        <Button type="submit" form={formId} disabled={busy || disabled} aria-busy={busy || undefined} className="h-auto min-h-12 min-w-0 flex-1 py-2 text-center whitespace-normal md:min-h-11 md:flex-none">
          {busy ? <Spinner aria-hidden="true" /> : null}
          {busy && busyLabel ? busyLabel : primaryLabel}
          {!busy && <ArrowRight aria-hidden="true" />}
        </Button>
      </div>
    </div>
  );
}
