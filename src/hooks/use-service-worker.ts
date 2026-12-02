"use client";

import { useEffect } from "react";

export function useServiceWorker(url: string, enabled: boolean) {
  useEffect(() => {
    if (!enabled || !("serviceWorker" in navigator)) return;
    // Offline support is an enhancement: a blocked or failed registration must not break the flow.
    navigator.serviceWorker.register(url, { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, [url, enabled]);
}
