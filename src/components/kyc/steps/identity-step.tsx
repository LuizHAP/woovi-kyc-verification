"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FileUpload } from "@/components/ui/file-upload";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/i18n/use-translation";
import { onlyDigits } from "@/lib/digits";
import { formatCpf } from "@/lib/format/cpf";
import { DOCUMENT_TYPES, emptyIdentity, hasBackSide, identitySchema, type IdentityInput, type IdentityValues } from "@/lib/validation/identity";
import { cn } from "@/lib/utils";
import { KycStep } from "../kyc-step";
import { useReportPending } from "../use-report-pending";
import { useMultiStepForm } from "../use-multi-step-form";

const pickIdentity = ({ documentType, cpf, documentNumber }: IdentityInput) => ({ documentType, cpf, documentNumber });

export function IdentityStep() {
  const { t } = useTranslation();
  const { state, completeStep } = useMultiStepForm();
  const {
    register,
    control,
    handleSubmit,
    subscribe,
    formState: { errors, submitCount },
  } = useForm<IdentityInput, unknown, IdentityValues>({
    resolver: zodResolver(identitySchema),
    mode: "onTouched",
    defaultValues: { ...emptyIdentity, ...state.data.identity, ...state.pending.identity },
  });
  useReportPending("identity", subscribe, pickIdentity);
  const documentType = useWatch({ control, name: "documentType" });
  const message = (key?: string) => (key ? t(key) : undefined);
  const isPassport = documentType === "passport";

  return (
    <KycStep
      step="identity"
      onSubmit={handleSubmit((values) => completeStep("identity", values))}
      showErrorSummary={submitCount > 0 && Object.keys(errors).length > 0}
    >
      <FormField id="identity-documentType" label={t("fields.documentType.label")} error={message(errors.documentType?.message)} required>
        {({ id, ...aria }) => (
          <Controller
            control={control}
            name="documentType"
            render={({ field }) => (
              <RadioGroup
                id={id}
                ref={field.ref}
                aria-labelledby={`${id}-label`}
                {...aria}
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  field.onBlur();
                }}
                className="grid gap-3 md:grid-cols-3"
              >
                {DOCUMENT_TYPES.map((type) => (
                  <Label
                    key={type}
                    htmlFor={`${id}-${type}`}
                    className={cn(
                      "flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border bg-card px-4 py-3 text-base font-medium transition-colors hover:bg-muted",
                      field.value === type && "border-2 border-primary bg-accent text-accent-foreground hover:bg-accent",
                    )}
                  >
                    <RadioGroupItem id={`${id}-${type}`} value={type} />
                    {t(`fields.documentType.${type}`)}
                  </Label>
                ))}
              </RadioGroup>
            )}
          />
        )}
      </FormField>

      <div className="grid gap-5 md:grid-cols-2 md:gap-4">
        <FormField id="identity-cpf" label={t("fields.cpf.label")} error={message(errors.cpf?.message)} required>
          {(props) => (
            <Controller
              control={control}
              name="cpf"
              render={({ field }) => (
                <Input
                  {...props}
                  ref={field.ref}
                  inputMode="numeric"
                  placeholder={t("fields.cpf.placeholder")}
                  className="font-mono"
                  value={formatCpf(field.value)}
                  onChange={(event) => field.onChange(onlyDigits(event.target.value).slice(0, 11))}
                  onBlur={field.onBlur}
                />
              )}
            />
          )}
        </FormField>

        <FormField
          id="identity-documentNumber"
          label={t("fields.documentNumber.label")}
          description={documentType ? t(`fields.documentNumber.${documentType}`) : t("fields.documentNumber.empty")}
          error={message(errors.documentNumber?.message)}
          required
        >
          {(props) => <Input {...props} autoComplete="off" className="font-mono uppercase" {...register("documentNumber")} />}
        </FormField>
      </div>

      <div className={cn("grid gap-5", hasBackSide(documentType) && "md:grid-cols-2 md:gap-4")}>
        <Controller
          control={control}
          name="documentFront"
          render={({ field }) => (
            <FileUpload
              id="identity-front"
              label={isPassport ? t("fields.documentFront.labelPassport") : t("fields.documentFront.label")}
              value={field.value}
              onChange={(file) => {
                field.onChange(file);
                field.onBlur();
              }}
              error={message(errors.documentFront?.message)}
              required
            />
          )}
        />
        {hasBackSide(documentType) && (
          <Controller
            control={control}
            name="documentBack"
            render={({ field }) => (
              <FileUpload
                id="identity-back"
                label={t("fields.documentBack.label")}
                value={field.value}
                onChange={(file) => {
                  field.onChange(file);
                  field.onBlur();
                }}
                error={message(errors.documentBack?.message)}
                required
              />
            )}
          />
        )}
      </div>
    </KycStep>
  );
}
