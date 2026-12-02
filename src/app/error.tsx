"use client";

import { RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n/use-translation";

export default function RouteError({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = useTranslation();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col items-center gap-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{t("errorBoundary.title")}</h1>
      <p className="text-muted-foreground">{t("errorBoundary.body")}</p>
      <Button type="button" onClick={() => retry()}>
        <RotateCcw aria-hidden="true" />
        {t("errorBoundary.reload")}
      </Button>
    </main>
  );
}
