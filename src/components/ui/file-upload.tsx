"use client";

import { FileText, RefreshCw, Upload, X } from "lucide-react";
import type { ReactNode } from "react";
import { useFileUpload } from "@/hooks/use-file-upload";
import { useTranslation } from "@/i18n/use-translation";
import { formatFileSize } from "@/lib/format/file-size";
import { DOCUMENT_KINDS, MAX_FILE_SIZE_BYTES, MIME_BY_KIND, type AttachedFile, type FileKind } from "@/lib/validation/file";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { FormField } from "./form-field";
import { ObjectUrlImage } from "./object-url-image";
import { Spinner } from "./spinner";

export interface FileUploadProps {
  id: string;
  label: ReactNode;
  value: AttachedFile | null;
  onChange: (file: AttachedFile | null) => void;
  accept?: readonly FileKind[];
  maxSizeBytes?: number;
  description?: ReactNode;
  error?: string;
  required?: boolean;
  capture?: "user" | "environment";
}

function AttachedFileRow({ file, onReplace, onRemove }: { file: AttachedFile; onReplace: () => void; onRemove: () => void }) {
  const { t } = useTranslation();
  const isImage = file.kind !== "pdf";

  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card p-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-150">
      {isImage ? (
        <ObjectUrlImage file={file.file} alt={file.name} className="size-12 shrink-0 rounded-sm border object-cover" />
      ) : (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-accent text-accent-foreground">
          <FileText aria-hidden="true" className="size-6" />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">{file.name}</span>
        <span className="flex gap-1.5 text-xs text-muted-foreground">
          <span>{formatFileSize(file.size)}</span>
          {!isImage && (
            <>
              <span aria-hidden="true">·</span>
              <span>{t("upload.pdf")}</span>
            </>
          )}
        </span>
      </div>
      <Button type="button" variant="outline" onClick={onReplace} className="hidden sm:inline-flex">
        <RefreshCw aria-hidden="true" />
        {t("upload.replace")}
      </Button>
      <Button type="button" variant="ghost" size="icon" aria-label={t("upload.removeFile", { name: file.name })} onClick={onRemove}>
        <X aria-hidden="true" />
      </Button>
    </div>
  );
}

export function FileUpload({
  id,
  label,
  value,
  onChange,
  accept = DOCUMENT_KINDS,
  maxSizeBytes = MAX_FILE_SIZE_BYTES,
  description,
  error,
  required = false,
  capture,
}: FileUploadProps) {
  const { t } = useTranslation();
  const upload = useFileUpload({ onChange, accept, maxSizeBytes });
  const message = upload.error ? t(upload.error) : error;
  const hint = accept.includes("pdf") ? t("upload.hintDocuments") : t("upload.hintImages");

  return (
    <FormField id={id} label={label} description={description ?? hint} error={message} required={required}>
      {(props) => (
        <div className="flex flex-col gap-2">
          <input
            ref={upload.inputRef}
            id={props.id}
            type="file"
            tabIndex={-1}
            aria-hidden="true"
            className="sr-only"
            accept={accept.map((kind) => MIME_BY_KIND[kind]).join(",")}
            capture={capture}
            onChange={(event) => {
              void upload.handleFiles(event.target.files);
              event.target.value = "";
            }}
          />
          {value ? (
            <AttachedFileRow file={value} onReplace={upload.open} onRemove={() => onChange(null)} />
          ) : (
            <div
              data-testid={`dropzone-${id}`}
              data-dragging={upload.isDragging || undefined}
              {...upload.dropzoneProps}
              className={cn(
                "rounded-lg border-2 border-dashed border-input bg-muted/40 transition-colors",
                upload.isDragging && "border-primary bg-accent",
                props["aria-invalid"] && !upload.isDragging && "border-destructive bg-destructive-soft",
              )}
            >
              <button
                type="button"
                onClick={upload.open}
                aria-labelledby={`${id}-label ${id}-prompt`}
                aria-describedby={props["aria-describedby"]}
                aria-invalid={props["aria-invalid"]}
                className="flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-lg px-4 py-6 text-center"
              >
                {upload.isChecking ? (
                  <>
                    <Spinner aria-hidden="true" className="size-6" />
                    <span className="text-sm text-muted-foreground">{t("upload.checking")}</span>
                  </>
                ) : (
                  <>
                    <span className="flex size-10 items-center justify-center rounded-full bg-card text-primary shadow-sm">
                      <Upload aria-hidden="true" className="size-5" />
                    </span>
                    {upload.isDragging ? (
                      <span className="text-sm font-medium">{t("upload.dropHere")}</span>
                    ) : (
                      <span id={`${id}-prompt`} className="text-sm">
                        {t("upload.prompt")}{" "}
                        <span className="font-medium text-primary underline underline-offset-4">
                          {t("upload.browse")}
                        </span>
                      </span>
                    )}
                  </>
                )}
              </button>
            </div>
          )}
          {upload.notice && <p className="text-sm text-muted-foreground">{t(upload.notice)}</p>}
        </div>
      )}
    </FormField>
  );
}
