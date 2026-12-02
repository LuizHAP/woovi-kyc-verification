import { z } from "zod";
import { attachedFileSchema, requiredFile } from "./attached-file";
import { isValidCpf } from "./cpf";

export const DOCUMENT_TYPES = ["passport", "drivers_license", "rg"] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

const DOCUMENT_NUMBER_RULES: Record<DocumentType, RegExp> = {
  passport: /^[A-Za-z0-9]{6,9}$/,
  drivers_license: /^\d{11}$/,
  rg: /^[A-Za-z0-9]{5,14}$/,
};

export function normalizeDocumentNumber(value: string): string {
  return value.replace(/[\s.\-/]/g, "").toUpperCase();
}

export function hasBackSide(type: DocumentType | ""): boolean {
  return type === "drivers_license" || type === "rg";
}

export const identitySchema = z
  .object({
    documentType: z.union([z.enum(DOCUMENT_TYPES), z.literal("")]).refine((v) => v !== "", "errors.required"),
    cpf: z
      .string()
      .trim()
      .min(1, "errors.required")
      .refine(isValidCpf, "errors.cpf.invalid"),
    documentNumber: z.string().trim().min(1, "errors.required"),
    documentFront: requiredFile(),
    documentBack: attachedFileSchema,
  })
  .superRefine((value, ctx) => {
    const type = value.documentType;
    if (!type) return;
    if (value.documentNumber && !DOCUMENT_NUMBER_RULES[type].test(normalizeDocumentNumber(value.documentNumber))) {
      ctx.addIssue({ code: "custom", path: ["documentNumber"], message: "errors.documentNumber.invalid" });
    }
    if (hasBackSide(type) && !value.documentBack) {
      ctx.addIssue({ code: "custom", path: ["documentBack"], message: "errors.file.required" });
    }
  })
  .transform((value) => ({
    ...value,
    documentType: value.documentType as DocumentType,
    documentNumber: normalizeDocumentNumber(value.documentNumber),
    documentBack: hasBackSide(value.documentType) ? value.documentBack : null,
  }));

export type IdentityInput = z.input<typeof identitySchema>;
export type IdentityValues = z.output<typeof identitySchema>;
export type IdentityText = Pick<IdentityValues, "documentType" | "cpf" | "documentNumber">;

export const emptyIdentity: IdentityInput = {
  documentType: "",
  cpf: "",
  documentNumber: "",
  documentFront: null,
  documentBack: null,
};
