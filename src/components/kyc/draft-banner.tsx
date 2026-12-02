"use client";

import { History, X } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n/use-translation";
import { clearDraft } from "@/lib/draft";
import { useMultiStepForm } from "./use-multi-step-form";

export function DraftBanner() {
  const { t } = useTranslation();
  const { state, dispatch, reset } = useMultiStepForm();
  if (!state.draftRestored) return null;

  return (
    <Alert variant="info" role="status" className="relative pr-14 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200">
      <History aria-hidden="true" />
      <AlertTitle>{t("draft.restored")}</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-2">
        <p>{t("draft.restoredBody")}</p>
        <Button
          type="button"
          variant="link"
          className="h-auto min-h-11 p-0"
          onClick={() => {
            clearDraft();
            reset();
          }}
        >
          {t("draft.discard")}
        </Button>
      </AlertDescription>
      <Button type="button" variant="ghost" size="icon" aria-label={t("actions.close")} className="absolute top-1 right-1" onClick={() => dispatch({ type: "DISMISS_DRAFT_NOTICE" })}>
        <X aria-hidden="true" />
      </Button>
    </Alert>
  );
}
