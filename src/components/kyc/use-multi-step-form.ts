"use client";

import { useCallback, useContext, useMemo } from "react";
import { canGoTo, type FlowAction } from "@/components/kyc/flow-reducer";
import { KycFlowContext } from "@/components/kyc/kyc-flow-provider";
import type { StepIndex } from "@/lib/kyc";

type SaveStepAction = Extract<FlowAction, { type: "SAVE_STEP" }>;

export function useMultiStepForm() {
  const context = useContext(KycFlowContext);
  if (!context) throw new Error("useMultiStepForm must be used inside <KycFlowProvider>");
  const { state, dispatch } = context;

  const completeStep = useCallback(
    <S extends SaveStepAction["step"]>(step: S, values: Extract<SaveStepAction, { step: S }>["values"]) => {
      dispatch({ type: "SAVE_STEP", step, values } as SaveStepAction);
      dispatch({ type: "NEXT" });
    },
    [dispatch],
  );

  return useMemo(
    () => ({
      state,
      dispatch,
      completeStep,
      next: () => dispatch({ type: "NEXT" }),
      back: () => dispatch({ type: "BACK" }),
      goTo: (step: StepIndex) => dispatch({ type: "GO_TO_STEP", step }),
      editFromReview: (step: StepIndex) => dispatch({ type: "EDIT_FROM_REVIEW", step }),
      clearStep: () => dispatch({ type: "CLEAR_STEP" }),
      reset: () => dispatch({ type: "RESET" }),
      isStepReachable: (step: number) => canGoTo(state, step as StepIndex),
    }),
    [state, dispatch, completeStep],
  );
}
