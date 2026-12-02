"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { FileUpload } from "@/components/ui/file-upload";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMultiStepForm } from "../use-multi-step-form";
import { useTranslation } from "@/i18n/use-translation";
import { BRAZIL_STATES } from "@/lib/brazil-states";
import { onlyDigits } from "@/lib/digits";
import { formatCep } from "@/lib/format/cep";
import { addressSchema, emptyAddress, type AddressInput, type AddressValues } from "@/lib/validation/address";
import { KycStep } from "../kyc-step";
import { useReportPending } from "../use-report-pending";

const pickAddress = ({ street, city, state, postalCode }: AddressInput) => ({ street, city, state, postalCode });

export function AddressStep() {
  const { t } = useTranslation();
  const { state, completeStep } = useMultiStepForm();
  const country = state.data.personal?.country ?? "";
  const isBrazil = country === "BR";
  const schema = useMemo(() => addressSchema(country), [country]);
  const {
    register,
    control,
    handleSubmit,
    subscribe,
    formState: { errors, submitCount },
  } = useForm<AddressInput, unknown, AddressValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { ...emptyAddress, ...state.data.address, ...state.pending.address },
  });
  useReportPending("address", subscribe, pickAddress);
  const message = (key?: string) => (key ? t(key) : undefined);

  return (
    <KycStep
      step="address"
      onSubmit={handleSubmit((values) => completeStep("address", values))}
      showErrorSummary={submitCount > 0 && Object.keys(errors).length > 0}
    >
      <FormField id="address-street" label={t("fields.street.label")} error={message(errors.street?.message)} required>
        {(props) => <Input {...props} autoComplete="address-line1" placeholder={t("fields.street.placeholder")} {...register("street")} />}
      </FormField>

      <div className="grid gap-5 md:grid-cols-2 md:gap-4">
        <FormField id="address-city" label={t("fields.city.label")} error={message(errors.city?.message)} required>
          {(props) => <Input {...props} autoComplete="address-level2" placeholder={t("fields.city.placeholder")} {...register("city")} />}
        </FormField>

        <FormField id="address-state" label={t("fields.state.label")} error={message(errors.state?.message)} required>
          {(props) =>
            isBrazil ? (
              <Controller
                control={control}
                name="state"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger {...props} ref={field.ref} onBlur={field.onBlur} className="w-full">
                      <SelectValue placeholder={t("fields.state.placeholder")} />
                    </SelectTrigger>
                    <SelectContent className="max-h-80">
                      {BRAZIL_STATES.map((uf) => (
                        <SelectItem key={uf} value={uf}>
                          {uf}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            ) : (
              <Input {...props} autoComplete="address-level1" placeholder={t("fields.state.placeholderText")} {...register("state")} />
            )
          }
        </FormField>
      </div>

      <FormField
        id="address-postalCode"
        label={isBrazil ? t("fields.postalCode.labelBR") : t("fields.postalCode.label")}
        error={message(errors.postalCode?.message)}
        required
        className="md:max-w-[calc(50%-0.5rem)]"
      >
        {(props) =>
          isBrazil ? (
            <Controller
              control={control}
              name="postalCode"
              render={({ field }) => (
                <Input
                  {...props}
                  ref={field.ref}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  placeholder={t("fields.postalCode.placeholderBR")}
                  value={formatCep(field.value)}
                  onChange={(event) => field.onChange(onlyDigits(event.target.value).slice(0, 8))}
                  onBlur={field.onBlur}
                />
              )}
            />
          ) : (
            <Input {...props} autoComplete="postal-code" placeholder={t("fields.postalCode.placeholder")} {...register("postalCode")} />
          )
        }
      </FormField>

      <Controller
        control={control}
        name="proofOfAddress"
        render={({ field }) => (
          <FileUpload
            id="address-proof"
            label={t("fields.proofOfAddress.label")}
            description={t("fields.proofOfAddress.description")}
            value={field.value}
            onChange={(file) => {
              field.onChange(file);
              field.onBlur();
            }}
            error={message(errors.proofOfAddress?.message)}
            required
          />
        )}
      />
    </KycStep>
  );
}
