import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkEmailAvailability } from "./email-availability";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

async function run(email: string, signal?: AbortSignal) {
  const promise = checkEmailAvailability(email, { signal });
  const settled = promise.then(
    (value) => ({ value }),
    (error: unknown) => ({ error }),
  );
  await vi.advanceTimersByTimeAsync(400);
  return settled;
}

describe("checkEmailAvailability", () => {
  it.each([
    ["taken@example.com", false],
    ["TAKEN@Example.com", false],
    ["anyone@registered.example", false],
    ["maria@example.com", true],
  ])("%s → available %s", async (email, available) => {
    expect(await run(email)).toEqual({ value: { available } });
  });

  it("rejects for the error domain", async () => {
    const result = await run("x@error.example");
    expect(result).toEqual({ error: new Error("EMAIL_CHECK_FAILED") });
  });

  it("rejects with AbortError when aborted", async () => {
    const controller = new AbortController();
    const promise = checkEmailAvailability("maria@example.com", { signal: controller.signal });
    controller.abort();
    await expect(promise).rejects.toMatchObject({ name: "AbortError" });
  });

  it("does not resolve before the delay", async () => {
    let done = false;
    void checkEmailAvailability("maria@example.com").then(() => {
      done = true;
    });
    await vi.advanceTimersByTimeAsync(399);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toBe(true);
  });
});
