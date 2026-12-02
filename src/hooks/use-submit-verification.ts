"use client";

import { useCallback, useEffect, useRef } from "react";
import type { KycData, VerificationReceipt } from "@/lib/kyc";
import { submitVerification, toVerificationPayload } from "@/services/verification";

export function useSubmitVerification() {
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  return useCallback((data: Required<KycData>): Promise<VerificationReceipt> => {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    return submitVerification(toVerificationPayload(data), { signal: current.signal });
  }, []);
}
