"use client";

import { useEffect, useRef } from "react";

export function useStepFocus(stepKey: string | number, targetId: string) {
  const previous = useRef(stepKey);

  useEffect(() => {
    if (previous.current === stepKey) return;
    previous.current = stepKey;
    document.getElementById(targetId)?.focus();
  }, [stepKey, targetId]);
}
