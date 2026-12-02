"use client";

import { useEffect } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";
import type { PendingData } from "@/lib/kyc";
import type { FlowAction } from "./flow-reducer";
import { useMultiStepForm } from "./use-multi-step-form";

export function useReportPending<S extends keyof PendingData, T extends FieldValues>(
  step: S,
  subscribe: UseFormReturn<T>["subscribe"],
  pick: (values: T) => NonNullable<PendingData[S]>,
) {
  const { dispatch } = useMultiStepForm();

  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ values }) => dispatch({ type: "UPDATE_PENDING", step, values: pick(values) } as FlowAction),
      }),
    [subscribe, dispatch, step, pick],
  );
}
