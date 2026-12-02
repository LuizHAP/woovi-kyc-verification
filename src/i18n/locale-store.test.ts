import { afterEach, describe, expect, it, vi } from "vitest";
import { getLocaleSnapshot, getServerLocaleSnapshot, LOCALE_STORAGE_KEY, subscribeLocale, writeLocale } from "./locale-store";

afterEach(() => {
  vi.restoreAllMocks();
  writeLocale("en");
});

describe("locale store", () => {
  it("falls back to English when storage cannot be read", () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "pt-BR");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(getLocaleSnapshot()).toBe("en");
  });

  it("keeps the choice in memory and notifies listeners when storage cannot be written", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeLocale(listener);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    writeLocale("pt-BR");
    expect(getLocaleSnapshot()).toBe("pt-BR");
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it("drops the in-memory choice once storage works again", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
      throw new Error("quota");
    });
    writeLocale("pt-BR");
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "en");
    expect(getLocaleSnapshot()).toBe("pt-BR");
    writeLocale("en");
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "en");
    expect(getLocaleSnapshot()).toBe("en");
  });

  it("notifies on storage events for the locale key or a full clear only", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeLocale(listener);
    window.dispatchEvent(new StorageEvent("storage", { key: "other" }));
    expect(listener).not.toHaveBeenCalled();
    window.dispatchEvent(new StorageEvent("storage", { key: null }));
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    window.dispatchEvent(new StorageEvent("storage", { key: LOCALE_STORAGE_KEY }));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("always uses English on the server", () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "pt-BR");
    expect(getServerLocaleSnapshot()).toBe("en");
  });
});
