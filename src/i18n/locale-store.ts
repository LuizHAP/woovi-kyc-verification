import { DEFAULT_LOCALE, LOCALES, type Locale } from "./types";

export const LOCALE_STORAGE_KEY = "kyc-locale";
const listeners = new Set<() => void>();
let fallbackLocale: Locale | null = null;

function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

function readStoredLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(stored) ? stored : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function writeLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    fallbackLocale = null;
  } catch {
    // Storage can be unavailable (private mode, quota); keep the choice in memory for this page.
    fallbackLocale = locale;
  }
  listeners.forEach((listener) => listener());
}

export function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === LOCALE_STORAGE_KEY || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getLocaleSnapshot(): Locale {
  return fallbackLocale ?? readStoredLocale();
}

export function getServerLocaleSnapshot(): Locale {
  return DEFAULT_LOCALE;
}
