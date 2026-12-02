"use client";

import type { ReactNode } from "react";

export interface StepShellProps {
  stepNumber: number;
  totalSteps: number;
  title: string;
  eyebrow?: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

export function stepHeadingId(stepNumber: number) {
  return `step-${stepNumber}-title`;
}

export function StepShell({ stepNumber, title, eyebrow, description, children, footer }: StepShellProps) {
  return (
    <section
      aria-labelledby={stepHeadingId(stepNumber)}
      className="flex flex-col gap-5 rounded-lg border bg-card px-4 py-5 text-card-foreground shadow-md md:gap-6 md:p-6 lg:p-8"
    >
      <header key={stepNumber} className="flex flex-col gap-1.5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-200">
        {eyebrow && <p className="hidden text-xs font-medium text-muted-foreground md:block">{eyebrow}</p>}
        <h2
          id={stepHeadingId(stepNumber)}
          tabIndex={-1}
          className="text-2xl font-semibold tracking-tight outline-none md:text-[28px]/[34px]"
        >
          {title}
        </h2>
        {description && <p className="text-base text-muted-foreground">{description}</p>}
      </header>
      <div key={`body-${stepNumber}`} className="flex flex-col gap-5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200">
        {children}
      </div>
      {footer}
    </section>
  );
}
