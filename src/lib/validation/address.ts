import { z } from "zod";
import { BRAZIL_STATES } from "@/lib/brazil-states";
import { requiredFile } from "./attached-file";
import { isValidPostalCode } from "./postal-code";

export function addressSchema(country: string) {
  const isBrazil = country === "BR";
  return z.object({
    street: z.string().trim().min(1, "errors.required").min(3, "errors.street.length").max(120, "errors.street.length"),
    city: z.string().trim().min(1, "errors.required").min(2, "errors.city.length").max(80, "errors.city.length"),
    state: z
      .string()
      .trim()
      .min(1, "errors.required")
      .refine(
        (value) => (isBrazil ? (BRAZIL_STATES as readonly string[]).includes(value) : value.length >= 2 && value.length <= 80),
        "errors.state.invalid",
      ),
    postalCode: z
      .string()
      .trim()
      .min(1, "errors.required")
      .refine((value) => isValidPostalCode(country, value), isBrazil ? "errors.postalCode.cep" : "errors.postalCode.invalid"),
    proofOfAddress: requiredFile(),
  });
}

export type AddressInput = z.input<ReturnType<typeof addressSchema>>;
export type AddressValues = z.output<ReturnType<typeof addressSchema>>;
export type AddressText = Omit<AddressValues, "proofOfAddress">;

export const emptyAddress: AddressInput = { street: "", city: "", state: "", postalCode: "", proofOfAddress: null };
