"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { z } from "zod";
import { checkEmailAvailability } from "@/services/email-availability";
import { useDebouncedValue } from "./use-debounced-value";

export type EmailStatus = "idle" | "checking" | "available" | "taken" | "error";
type Settled = Extract<EmailStatus, "available" | "taken" | "error">;

const EMAIL_CHECK_DELAY_MS = 500;
const emailFormat = z.email();

function isCheckable(email: string) {
  return emailFormat.safeParse(email).success;
}

export function useEmailAvailability(rawEmail: string) {
  const email = rawEmail.trim().toLowerCase();
  const debounced = useDebouncedValue(email, EMAIL_CHECK_DELAY_MS);
  const [result, setResult] = useState<{ email: string; status: Settled } | null>(null);
  const inFlight = useRef<{ email: string; controller: AbortController; promise: Promise<Settled | null> } | null>(null);

  const start = useCallback((target: string) => {
    if (inFlight.current?.email === target) return inFlight.current.promise;
    inFlight.current?.controller.abort();
    const controller = new AbortController();
    const promise = checkEmailAvailability(target, { signal: controller.signal }).then(
      ({ available }): Settled => (available ? "available" : "taken"),
      (error: unknown): Settled | null => (error instanceof DOMException && error.name === "AbortError" ? null : "error"),
    );
    inFlight.current = { email: target, controller, promise };
    void promise.then((status) => {
      if (status) setResult({ email: target, status });
    });
    return promise;
  }, []);

  useEffect(() => {
    if (isCheckable(debounced)) void start(debounced);
  }, [debounced, start]);

  useEffect(() => () => inFlight.current?.controller.abort(), []);

  let status: EmailStatus = "idle";
  if (isCheckable(email)) {
    if (result?.email === email) status = result.status;
    else if (debounced === email) status = "checking";
  }

  const waitForResult = useCallback(async (): Promise<EmailStatus> => {
    if (!isCheckable(email)) return "idle";
    if (result?.email === email) return result.status;
    return (await start(email)) ?? "idle";
  }, [email, result, start]);

  return { status, waitForResult };
}
