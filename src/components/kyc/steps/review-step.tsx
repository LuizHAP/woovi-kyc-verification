"use client";

import { CircleAlert, FileText, Pencil } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ObjectUrlImage } from "@/components/ui/object-url-image";
import { useSubmitVerification } from "@/hooks/use-submit-verification";
import { useTranslation } from "@/i18n/use-translation";
import { getCountryName } from "@/lib/countries";
import { formatCep } from "@/lib/format/cep";
import { maskCpf, maskDocumentNumber } from "@/lib/format/mask";
import { formatPhoneInput } from "@/lib/format/phone";
import { isComplete, type StepIndex } from "@/lib/kyc";
import { getCallingCode } from "@/lib/validation/phone";
import { KycStep } from "../kyc-step";
import { TermsDialog } from "../terms-dialog";
import { useMultiStepForm } from "../use-multi-step-form";

type Row = { label: string; value: ReactNode };

function SummarySection({ title, step, rows, disabled, onEdit }: { title: string; step: StepIndex; rows: Row[]; disabled: boolean; onEdit: (step: StepIndex) => void }) {
  const { t } = useTranslation();
  return (
    <section aria-labelledby={`summary-${step}`} className="flex flex-col gap-3 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 id={`summary-${step}`} className="text-base font-semibold">
          {title}
        </h3>
        <Button type="button" variant="ghost" disabled={disabled} aria-label={t("actions.editSection", { section: title })} onClick={() => onEdit(step)}>
          <Pencil aria-hidden="true" />
          {t("actions.edit")}
        </Button>
      </div>
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-sm text-muted-foreground">{row.label}</dt>
            <dd className="text-base break-words">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function FileName({ name }: { name: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <FileText aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{name}</span>
    </span>
  );
}

export function ReviewStep() {
  const { t, locale } = useTranslation();
  const { state, dispatch, editFromReview } = useMultiStepForm();
  const submit = useSubmitVerification();
  const [accepted, setAccepted] = useState(false);
  const [showTermsError, setShowTermsError] = useState(false);
  const submitting = state.status === "submitting";
  const data = state.data;
  if (!isComplete(data)) return null;
  const { personal, address, identity, selfie } = data;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || !isComplete(data)) return;
    if (!accepted) {
      setShowTermsError(true);
      return;
    }
    dispatch({ type: "SUBMIT_START" });
    try {
      dispatch({ type: "SUBMIT_SUCCESS", receipt: await submit(data) });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      dispatch({ type: "SUBMIT_FAILURE" });
    }
  }

  const birthDate = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${personal.birthDate}T00:00:00Z`));
  const termsError = showTermsError && !accepted;

  return (
    <KycStep
      step="review"
      onSubmit={(event) => void onSubmit(event)}
      primaryLabel={state.status === "failed" ? t("actions.tryAgain") : t("actions.submit")}
      busy={submitting}
      busyLabel={t("actions.submitting")}
    >
      {state.status === "failed" && (
        <Alert variant="destructive" role="alert">
          <CircleAlert aria-hidden="true" />
          <AlertDescription>{t("review.submitError")}</AlertDescription>
        </Alert>
      )}
      <SummarySection
        title={t("steps.personal.title")}
        step={0}
        disabled={submitting}
        onEdit={editFromReview}
        rows={[
          { label: t("fields.fullName.label"), value: personal.fullName },
          { label: t("fields.email.label"), value: personal.email },
          { label: t("fields.phone.label"), value: `+${getCallingCode(personal.phoneCountry)} ${formatPhoneInput(personal.phoneCountry, personal.phoneNumber)}` },
          { label: t("fields.birthDate.label"), value: birthDate },
          { label: t("fields.country.label"), value: getCountryName(personal.country, locale) },
        ]}
      />
      <SummarySection
        title={t("steps.address.title")}
        step={1}
        disabled={submitting}
        onEdit={editFromReview}
        rows={[
          { label: t("fields.street.label"), value: address.street },
          { label: t("fields.city.label"), value: address.city },
          { label: t("fields.state.label"), value: address.state },
          { label: t("fields.postalCode.label"), value: personal.country === "BR" ? formatCep(address.postalCode) : address.postalCode },
          { label: t("fields.proofOfAddress.label"), value: <FileName name={address.proofOfAddress.name} /> },
        ]}
      />
      <SummarySection
        title={t("steps.identity.title")}
        step={2}
        disabled={submitting}
        onEdit={editFromReview}
        rows={[
          { label: t("fields.documentType.label"), value: t(`fields.documentType.${identity.documentType}`) },
          { label: t("fields.cpf.label"), value: maskCpf(identity.cpf) },
          { label: t("fields.documentNumber.label"), value: maskDocumentNumber(identity.documentNumber) },
          { label: t("fields.documentFront.label"), value: <FileName name={identity.documentFront.name} /> },
          { label: t("fields.documentBack.label"), value: identity.documentBack ? <FileName name={identity.documentBack.name} /> : t("review.noBack") },
        ]}
      />
      <SummarySection
        title={t("steps.selfie.title")}
        step={3}
        disabled={submitting}
        onEdit={editFromReview}
        rows={[
          {
            label: selfie.source === "camera" ? t("selfie.sourceCamera") : t("selfie.sourceUpload"),
            value: <ObjectUrlImage file={selfie.selfie.file} alt={t("selfie.previewAlt")} className="size-20 rounded-full border object-cover" />,
          },
        ]}
      />
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-3">
          <Checkbox
            id="terms"
            checked={accepted}
            disabled={submitting}
            onCheckedChange={(checked) => setAccepted(checked === true)}
            aria-labelledby="terms-prefix terms-link"
            aria-invalid={termsError || undefined}
            aria-describedby={termsError ? "terms-error" : undefined}
            className="size-5"
          />
          <p className="flex flex-wrap items-center gap-x-1 text-base">
            <label id="terms-prefix" htmlFor="terms" className="cursor-pointer">
              {t("review.terms.prefix")}
            </label>
            <TermsDialog id="terms-link" />
          </p>
        </div>
        {termsError && (
          <p id="terms-error" className="flex items-center gap-1.5 text-sm font-medium text-destructive">
            <CircleAlert aria-hidden="true" className="size-4" />
            {t("errors.terms.required")}
          </p>
        )}
      </div>
    </KycStep>
  );
}
