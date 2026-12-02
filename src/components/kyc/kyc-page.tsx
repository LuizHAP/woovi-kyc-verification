"use client";

import { Lock } from "lucide-react";
import { useTranslation } from "@/i18n/use-translation";
import { KycFlow } from "./kyc-flow";

export function KycPage() {
  const { t } = useTranslation();
  return (
    <main id="main" tabIndex={-1} className="mx-auto flex w-full max-w-[720px] flex-1 flex-col gap-6 px-4 pt-6 pb-10 outline-none md:gap-8 md:px-6 md:pt-10 lg:px-0 lg:pt-12">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-xl font-semibold tracking-tight md:text-2xl">{t("app.title")}</h1>
        <p className="text-sm text-muted-foreground md:text-base">{t("app.subtitle")}</p>
      </div>
      <KycFlow />
      <p className="flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
        <Lock aria-hidden="true" className="size-4 shrink-0" />
        {t("app.privacy")}
      </p>
    </main>
  );
}
