"use client";

import { ShieldCheck } from "lucide-react";
import { useTranslation } from "@/i18n/use-translation";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";

export function AppHeader() {
  const { t } = useTranslation();
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-3 px-4 md:h-16 md:px-6 lg:px-12">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-sm bg-primary text-primary-foreground">
            <ShieldCheck className="size-4" />
          </span>
          <span className="text-base font-semibold">{t("header.brand")}</span>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
