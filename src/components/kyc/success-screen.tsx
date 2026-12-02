"use client";

import { CircleCheck, RotateCcw } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n/use-translation";
import { useMultiStepForm } from "./use-multi-step-form";

export function SuccessScreen() {
  const { t, locale } = useTranslation();
  const { state, reset } = useMultiStepForm();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  if (!state.receipt) return null;
  const submittedAt = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short" }).format(new Date(state.receipt.submittedAt));

  return (
    <section
      aria-labelledby="success-title"
      className="flex flex-col items-center gap-5 rounded-lg border bg-card px-4 py-8 text-center text-card-foreground shadow-md motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 md:p-10"
    >
      <span className="flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
        <CircleCheck aria-hidden="true" className="size-9" />
      </span>
      <div className="flex flex-col gap-2">
        <h2 id="success-title" ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none md:text-[28px]/[34px]">
          {t("success.title")}
        </h2>
        <p className="text-base text-muted-foreground">{t("success.body")}</p>
      </div>
      <dl className="flex w-full max-w-sm flex-col gap-1 rounded-lg border bg-muted/40 p-4">
        <dt className="text-sm text-muted-foreground">{t("success.reference")}</dt>
        <dd className="font-mono text-xl font-semibold tracking-wider">{state.receipt.referenceNumber}</dd>
      </dl>
      <p className="text-sm text-muted-foreground">{t("success.submittedAt", { date: submittedAt })}</p>
      <Button type="button" variant="secondary" onClick={reset}>
        <RotateCcw aria-hidden="true" />
        {t("success.newVerification")}
      </Button>
    </section>
  );
}
