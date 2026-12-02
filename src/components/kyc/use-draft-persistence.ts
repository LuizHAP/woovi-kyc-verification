"use client";

import { useEffect } from "react";
import { clearDraft, DRAFT_DEBOUNCE_MS, readDraft, toDraft, writeDraft } from "@/lib/draft";
import { useMultiStepForm } from "./use-multi-step-form";

export function useDraftPersistence() {
  const { state, dispatch } = useMultiStepForm();
  const { currentStep, completedSteps, data, pending, status } = state;

  useEffect(() => {
    const draft = readDraft();
    if (draft) dispatch({ type: "RESTORE_DRAFT", draft });
  }, [dispatch]);

  useEffect(() => {
    if (status === "submitted") {
      clearDraft();
      return;
    }
    const timer = setTimeout(() => writeDraft(toDraft({ currentStep, completedSteps, data, pending })), DRAFT_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [currentStep, completedSteps, data, pending, status]);
}
