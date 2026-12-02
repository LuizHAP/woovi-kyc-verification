"use client";

import { createContext, useCallback, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { en } from "./dictionaries/en";
import { ptBR } from "./dictionaries/pt-br";
import { getLocaleSnapshot, getServerLocaleSnapshot, subscribeLocale, writeLocale } from "./locale-store";
import { translate } from "./translate";
import type { Dictionary, Locale, TranslationKey, TranslationParams } from "./types";

const DICTIONARIES: Record<Locale, Dictionary> = { en, "pt-BR": ptBR };

export interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey | (string & {}), params?: TranslationParams) => string;
}

export const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocale, getLocaleSnapshot, getServerLocaleSnapshot);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => writeLocale(next), []);
  const t = useCallback<I18nContextValue["t"]>(
    (key, params) => translate(DICTIONARIES[locale], key, params),
    [locale],
  );

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
