import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { abortError, delay } from "./abort";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("delay", () => {
  it("resolves after the given time", async () => {
    let done = false;
    void delay(100).then(() => {
      done = true;
    });
    await vi.advanceTimersByTimeAsync(99);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toBe(true);
  });

  it("rejects at once with an AbortError when the signal is already aborted", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(delay(100, controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("rejects when aborted while waiting", async () => {
    const controller = new AbortController();
    const promise = delay(100, controller.signal);
    controller.abort();
    await expect(promise).rejects.toEqual(abortError());
    expect(vi.getTimerCount()).toBe(0);
  });
});
