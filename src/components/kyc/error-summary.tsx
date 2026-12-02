"use client";

import { CircleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useTranslation } from "@/i18n/use-translation";

export function ErrorSummary({ visible }: { visible: boolean }) {
  const { t } = useTranslation();
  if (!visible) return null;
  return (
    <Alert variant="destructive" className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-150">
      <CircleAlert aria-hidden="true" />
      <AlertDescription>{t("errors.summary")}</AlertDescription>
    </Alert>
  );
}
