import { z } from "zod";
import { requiredFile } from "./attached-file";

export const selfieSchema = z.object({
  selfie: requiredFile("errors.selfie.required"),
  source: z.enum(["camera", "upload"]),
});

export type SelfieInput = z.input<typeof selfieSchema>;
export type SelfieValues = z.output<typeof selfieSchema>;
