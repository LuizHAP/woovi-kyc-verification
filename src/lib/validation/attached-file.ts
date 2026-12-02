import { z } from "zod";
import type { AttachedFile } from "./file";

export const attachedFileSchema = z.custom<AttachedFile | null>(
  (value) => value === null || (typeof value === "object" && value !== null && "file" in value && "kind" in value),
);

export function requiredFile(message = "errors.file.required") {
  return attachedFileSchema.refine((value): value is AttachedFile => value !== null, message);
}
