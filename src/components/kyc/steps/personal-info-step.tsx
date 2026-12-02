"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, TriangleAlert } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useEmailAvailability, type EmailStatus } from "@/hooks/use-email-availability";
import { useIsClient } from "@/hooks/use-is-client";
import { useMultiStepForm } from "../use-multi-step-form";
import { useTranslation } from "@/i18n/use-translation";
import { latestAdultBirthDate } from "@/lib/validation/age";
import { emptyPersonalInfo, personalInfoSchema, type PersonalInfo, type PersonalInfoInput } from "@/lib/validation/personal-info";
import { CountryField } from "../fields/country-field";
import { PhoneField } from "../fields/phone-field";
import { KycStep } from "../kyc-step";
import { useReportPending } from "../use-report-pending";

function EmailStatusLine({ status }: { status: EmailStatus }) {
  const { t } = useTranslation();
  if (status === "checking")
    return (
      <span className="flex items-center gap-1.5 text-muted-foreground">
        <Spinner aria-hidden="true" />
        {t("email.checking")}
      </span>
    );
  if (status === "available")
    return (
      <span className="flex items-center gap-1.5 text-success">
        <CircleCheck aria-hidden="true" className="size-4" />
        {t("email.available")}
      </span>
    );
  if (status === "error")
    return (
      <span className="flex items-start gap-1.5 text-warning">
        <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {t("email.checkFailed")}
      </span>
    );
  return null;
}

const pickPersonal = (values: PersonalInfoInput) => ({ ...values });

export function PersonalInfoStep() {
  const { t } = useTranslation();
  const { state, completeStep } = useMultiStepForm();
  const isClient = useIsClient();
  const {
    register,
    control,
    handleSubmit,
    subscribe,
    setError,
    formState: { errors, submitCount, isSubmitting },
  } = useForm<PersonalInfoInput, unknown, PersonalInfo>({
    resolver: zodResolver(personalInfoSchema),
    mode: "onTouched",
    defaultValues: { ...emptyPersonalInfo, ...state.data.personal, ...state.pending.personal },
  });
  useReportPending("personal", subscribe, pickPersonal);
  const email = useWatch({ control, name: "email" });
  const { status, waitForResult } = useEmailAvailability(email);

  const onValid = async (values: PersonalInfo) => {
    if ((await waitForResult()) === "taken") {
      setError("email", { type: "taken", message: "errors.email.taken" }, { shouldFocus: true });
      return;
    }
    completeStep("personal", values);
  };

  const message = (key?: string) => (key ? t(key) : undefined);
  const emailError = message(errors.email?.message ?? (status === "taken" ? "errors.email.taken" : undefined));

  return (
    <KycStep
      step="personal"
      onSubmit={handleSubmit(onValid)}
      showErrorSummary={submitCount > 0 && Object.keys(errors).length > 0}
      busy={isSubmitting}
    >
      <FormField id="personal-fullName" label={t("fields.fullName.label")} description={t("fields.fullName.description")} error={message(errors.fullName?.message)} required>
        {(props) => <Input {...props} autoComplete="name" placeholder={t("fields.fullName.placeholder")} {...register("fullName")} />}
      </FormField>

      <FormField
        id="personal-email"
        label={t("fields.email.label")}
        status={emailError ? undefined : <EmailStatusLine status={status} />}
        error={emailError}
        required
      >
        {(props) => <Input {...props} type="email" inputMode="email" autoComplete="email" placeholder={t("fields.email.placeholder")} {...register("email")} />}
      </FormField>

      <div className="grid gap-5 md:grid-cols-2 md:gap-4">
        <FormField id="personal-phone" label={t("fields.phone.label")} error={message(errors.phoneNumber?.message)} required>
          {(props) => (
            <Controller
              control={control}
              name="phoneNumber"
              render={({ field }) => (
                <Controller
                  control={control}
                  name="phoneCountry"
                  render={({ field: countryField }) => (
                    <PhoneField
                      {...props}
                      ref={field.ref}
                      country={countryField.value}
                      number={field.value}
                      onCountryChange={countryField.onChange}
                      onNumberChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                />
              )}
            />
          )}
        </FormField>

        <FormField id="personal-birthDate" label={t("fields.birthDate.label")} description={t("fields.birthDate.description")} error={message(errors.birthDate?.message)} required>
          {(props) => <Input {...props} type="date" min="1900-01-01" max={isClient ? latestAdultBirthDate() : undefined} autoComplete="bday" {...register("birthDate")} />}
        </FormField>
      </div>

      <FormField id="personal-country" label={t("fields.country.label")} error={message(errors.country?.message)} required>
        {(props) => (
          <Controller
            control={control}
            name="country"
            render={({ field }) => <CountryField {...props} ref={field.ref} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />}
          />
        )}
      </FormField>
    </KycStep>
  );
}
