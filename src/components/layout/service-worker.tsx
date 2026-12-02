"use client";

import { useServiceWorker } from "@/hooks/use-service-worker";

export function ServiceWorker() {
  useServiceWorker("/sw.js", process.env.NODE_ENV === "production");
  return null;
}
