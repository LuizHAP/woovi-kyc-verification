"use client";

import { useMemo, type Ref } from "react";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import type { FormFieldControlProps } from "@/components/ui/form-field";
import { useTranslation } from "@/i18n/use-translation";
import { filterCountries, getCountries } from "@/lib/countries";

interface CountryFieldProps extends FormFieldControlProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  ref?: Ref<HTMLButtonElement>;
}

export function CountryField(props: CountryFieldProps) {
  const { t, locale } = useTranslation();
  const countries = useMemo(() => getCountries(locale), [locale]);
  const options = useMemo<ComboboxOption[]>(() => countries.map((c) => ({ value: c.code, label: c.name })), [countries]);
  const filter = useMemo(
    () => (_options: readonly ComboboxOption[], query: string) =>
      filterCountries(countries, query).map((c) => ({ value: c.code, label: c.name })),
    [countries],
  );

  return (
    <Combobox
      {...props}
      options={options}
      filter={filter}
      placeholder={t("fields.country.placeholder")}
      searchPlaceholder={t("fields.country.search")}
      emptyText={t("fields.country.empty")}
    />
  );
}
