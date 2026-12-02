import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as service from "@/services/email-availability";
import { useEmailAvailability } from "./use-email-availability";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function flush(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

describe("use-email-availability", () => {
  it("stays idle for an invalid email", async () => {
    const spy = vi.spyOn(service, "checkEmailAvailability");
    const { result } = renderHook(() => useEmailAvailability("maria@"));
    await flush(1000);
    expect(result.current.status).toBe("idle");
    expect(spy).not.toHaveBeenCalled();
  });

  it("checks once after a 500 ms pause and reports a taken email", async () => {
    const spy = vi.spyOn(service, "checkEmailAvailability");
    const { result, rerender } = renderHook(({ email }) => useEmailAvailability(email), { initialProps: { email: "" } });
    rerender({ email: "taken@example.co" });
    await flush(200);
    rerender({ email: "taken@example.com" });
    await flush(499);
    expect(spy).not.toHaveBeenCalled();
    await flush(1);
    expect(result.current.status).toBe("checking");
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith("taken@example.com", expect.objectContaining({ signal: expect.any(AbortSignal) }));
    await flush(400);
    expect(result.current.status).toBe("taken");
  });

  it("reports an available email", async () => {
    const { result } = renderHook(() => useEmailAvailability("maria@example.com"));
    await flush(900);
    expect(result.current.status).toBe("available");
  });

  it("reports an error when the check fails", async () => {
    const { result } = renderHook(() => useEmailAvailability("x@error.example"));
    await flush(900);
    expect(result.current.status).toBe("error");
  });

  it("aborts a stale request when the email changes", async () => {
    const signals: AbortSignal[] = [];
    vi.spyOn(service, "checkEmailAvailability").mockImplementation((_email, options) => {
      if (options?.signal) signals.push(options.signal);
      return new Promise(() => {});
    });
    const { rerender } = renderHook(({ email }) => useEmailAvailability(email), { initialProps: { email: "a@example.com" } });
    await flush(500);
    rerender({ email: "b@example.com" });
    await flush(500);
    expect(signals[0]?.aborted).toBe(true);
    expect(signals[1]?.aborted).toBe(false);
  });

  it("waitForResult returns idle for an email that cannot be checked", async () => {
    const spy = vi.spyOn(service, "checkEmailAvailability");
    const { result } = renderHook(() => useEmailAvailability("maria@"));
    await expect(result.current.waitForResult()).resolves.toBe("idle");
    expect(spy).not.toHaveBeenCalled();
  });

  it("waitForResult reuses a settled result while another email is being checked", async () => {
    const spy = vi.spyOn(service, "checkEmailAvailability");
    const { result, rerender } = renderHook(({ email }) => useEmailAvailability(email), { initialProps: { email: "taken@example.com" } });
    await flush(900);
    rerender({ email: "maria@example.com" });
    await flush(500);
    expect(spy).toHaveBeenCalledTimes(2);
    rerender({ email: "taken@example.com" });
    await expect(result.current.waitForResult()).resolves.toBe("taken");
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it("waitForResult returns idle when its check is superseded by a newer email", async () => {
    const check = service.checkEmailAvailability;
    vi.spyOn(service, "checkEmailAvailability").mockImplementation((email, options) => check(email, { ...options, delayMs: 1000 }));
    const { result, rerender } = renderHook(({ email }) => useEmailAvailability(email), { initialProps: { email: "taken@example.com" } });
    let resolved: string | undefined;
    act(() => {
      void result.current.waitForResult().then((status) => {
        resolved = status;
      });
    });
    rerender({ email: "maria@example.com" });
    await flush(500);
    expect(resolved).toBe("idle");
    rerender({ email: "taken@example.com" });
    expect(result.current.status).toBe("idle");
    await flush(500);
    expect(result.current.status).toBe("checking");
    await flush(1000);
    expect(result.current.status).toBe("taken");
  });

  it("waitForResult resolves with the final status", async () => {
    const { result } = renderHook(() => useEmailAvailability("taken@example.com"));
    let resolved: string | undefined;
    act(() => {
      void result.current.waitForResult().then((status) => {
        resolved = status;
      });
    });
    await flush(900);
    expect(resolved).toBe("taken");
  });
});
