"use client";

import { useTranslation } from "@/i18n/use-translation";
import type { Locale } from "@/i18n/types";
import { cn } from "@/lib/utils";

const OPTIONS: ReadonlyArray<{ locale: Locale; short: string; shortMobile: string; name: string; lang: string }> = [
  { locale: "en", short: "EN", shortMobile: "EN", name: "English", lang: "en" },
  { locale: "pt-BR", short: "PT-BR", shortMobile: "PT", name: "Português", lang: "pt-BR" },
];

export function LanguageSwitcher() {
  const { t, locale, setLocale } = useTranslation();
  return (
    <div role="group" aria-label={t("header.language")} className="flex rounded-md border bg-muted p-0.5">
      {OPTIONS.map((option) => {
        const active = option.locale === locale;
        return (
          <button
            key={option.locale}
            type="button"
            lang={option.lang}
            aria-pressed={active}
            onClick={() => setLocale(option.locale)}
            className={cn(
              "flex min-h-11 min-w-11 items-center justify-center rounded-sm px-2.5 text-xs font-semibold transition-colors",
              active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span aria-hidden="true" className="md:hidden">{option.shortMobile}</span>
            <span aria-hidden="true" className="hidden md:inline">{option.short}</span>
            <span className="sr-only">{option.name}</span>
          </button>
        );
      })}
    </div>
  );
}
