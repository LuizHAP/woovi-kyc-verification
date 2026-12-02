import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useServiceWorker } from "./use-service-worker";

const original = Object.getOwnPropertyDescriptor(navigator, "serviceWorker");

function mockServiceWorker(register: (...args: unknown[]) => unknown) {
  Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { register } });
}

afterEach(() => {
  if (original) Object.defineProperty(navigator, "serviceWorker", original);
  else Reflect.deleteProperty(navigator, "serviceWorker");
});

describe("useServiceWorker", () => {
  it("registers the worker at the root scope when enabled", async () => {
    const register = vi.fn().mockResolvedValue({});
    mockServiceWorker(register);
    renderHook(() => useServiceWorker("/sw.js", true));
    await waitFor(() => expect(register).toHaveBeenCalledWith("/sw.js", { scope: "/", updateViaCache: "none" }));
  });

  it("does nothing when disabled", () => {
    const register = vi.fn().mockResolvedValue({});
    mockServiceWorker(register);
    renderHook(() => useServiceWorker("/sw.js", false));
    expect(register).not.toHaveBeenCalled();
  });

  it("does nothing when the browser has no service worker support", () => {
    Reflect.deleteProperty(navigator, "serviceWorker");
    expect(() => renderHook(() => useServiceWorker("/sw.js", true))).not.toThrow();
  });

  it("handles a failed registration so the flow keeps working", async () => {
    const rejection = Promise.reject(new Error("blocked"));
    const then = vi.spyOn(rejection, "then");
    // A plain function, because vi.fn() attaches its own handlers to returned promises.
    Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { register: () => rejection } });
    renderHook(() => useServiceWorker("/sw.js", true));
    await waitFor(() => expect(then.mock.calls.some(([, onRejected]) => typeof onRejected === "function")).toBe(true));
    await rejection.catch(() => {});
  });
});
