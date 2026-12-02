import { z } from "zod";
import { isAdult, isValidBirthDate } from "./age";
import { isValidPhone } from "./phone";

const emailFormat = z.email();

export const personalInfoSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, "errors.required")
      .min(3, "errors.fullName.length")
      .max(100, "errors.fullName.length")
      .refine((value) => value.split(/\s+/).filter(Boolean).length >= 2, "errors.fullName.words"),
    email: z
      .string()
      .trim()
      .min(1, "errors.required")
      .refine((value) => emailFormat.safeParse(value).success, "errors.email.invalid"),
    phoneCountry: z.string().min(1, "errors.required"),
    phoneNumber: z.string().trim().min(1, "errors.required"),
    birthDate: z
      .string()
      .min(1, "errors.required")
      .superRefine((value, ctx) => {
        if (!isValidBirthDate(value)) ctx.addIssue({ code: "custom", message: "errors.birthDate.invalid" });
        else if (!isAdult(value)) ctx.addIssue({ code: "custom", message: "errors.birthDate.underage" });
      }),
    country: z.string().min(1, "errors.required"),
  })
  .superRefine((value, ctx) => {
    if (value.phoneNumber && !isValidPhone(value.phoneCountry, value.phoneNumber)) {
      ctx.addIssue({ code: "custom", path: ["phoneNumber"], message: "errors.phone.invalid" });
    }
  });

export type PersonalInfoInput = z.input<typeof personalInfoSchema>;
export type PersonalInfo = z.output<typeof personalInfoSchema>;

export const emptyPersonalInfo: PersonalInfoInput = {
  fullName: "",
  email: "",
  phoneCountry: "BR",
  phoneNumber: "",
  birthDate: "",
  country: "",
};
