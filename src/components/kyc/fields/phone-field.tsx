"use client";

import { useMemo, type Ref } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { FormFieldControlProps } from "@/components/ui/form-field";
import { useTranslation } from "@/i18n/use-translation";
import { getCountries } from "@/lib/countries";
import { onlyDigits } from "@/lib/digits";
import { formatPhoneInput } from "@/lib/format/phone";
import { getCallingCode } from "@/lib/validation/phone";

interface PhoneFieldProps extends FormFieldControlProps {
  country: string;
  number: string;
  onCountryChange: (country: string) => void;
  onNumberChange: (digits: string) => void;
  onBlur?: () => void;
  ref?: Ref<HTMLInputElement>;
}

export function PhoneField({ country, number, onCountryChange, onNumberChange, onBlur, ref, id, ...aria }: PhoneFieldProps) {
  const { t, locale } = useTranslation();
  const countries = useMemo(() => getCountries(locale).filter((c) => getCallingCode(c.code)), [locale]);

  return (
    <div className="flex gap-2">
      <Select value={country} onValueChange={onCountryChange}>
        <SelectTrigger aria-label={t("fields.phone.countryCode")} className="w-28 shrink-0">
          <SelectValue>{`${country} +${getCallingCode(country)}`}</SelectValue>
        </SelectTrigger>
        <SelectContent className="max-h-80">
          {countries.map((c) => (
            <SelectItem key={c.code} value={c.code}>
              {c.name} +{getCallingCode(c.code)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        id={id}
        ref={ref}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder={t("fields.phone.placeholder")}
        value={formatPhoneInput(country, number)}
        onChange={(event) => onNumberChange(onlyDigits(event.target.value).slice(0, 15))}
        onBlur={onBlur}
        {...aria}
      />
    </div>
  );
}
