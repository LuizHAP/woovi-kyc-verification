"use client";

import { useCallback, useRef, useState, type DragEvent } from "react";
import { DOCUMENT_KINDS, MAX_FILE_SIZE_BYTES, validateFile, type AttachedFile, type FileKind } from "@/lib/validation/file";

export type FileUploadError = "errors.file.size" | "errors.file.type" | "errors.file.typeImage";

export interface UseFileUploadOptions {
  onChange: (file: AttachedFile) => void;
  accept?: readonly FileKind[];
  maxSizeBytes?: number;
}

export function useFileUpload({ onChange, accept = DOCUMENT_KINDS, maxSizeBytes = MAX_FILE_SIZE_BYTES }: UseFileUploadOptions) {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState<FileUploadError | null>(null);
  const [notice, setNotice] = useState<"upload.multiple" | null>(null);

  const handleFiles = useCallback(
    async (files: ArrayLike<File> | null) => {
      const list = files ? Array.from(files) : [];
      const [first] = list;
      if (!first) return;
      setNotice(list.length > 1 ? "upload.multiple" : null);
      setIsChecking(true);
      const result = await validateFile(first, { accept, maxSizeBytes });
      setIsChecking(false);
      if (result.ok) {
        setError(null);
        onChange(result.file);
        return;
      }
      setError(result.error === "errors.file.type" && !accept.includes("pdf") ? "errors.file.typeImage" : result.error);
    },
    [accept, maxSizeBytes, onChange],
  );

  const open = useCallback(() => inputRef.current?.click(), []);

  const dropzoneProps = {
    onDragEnter: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      dragDepth.current += 1;
      setIsDragging(true);
    },
    onDragOver: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setIsDragging(false);
    },
    onDrop: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      dragDepth.current = 0;
      setIsDragging(false);
      void handleFiles(event.dataTransfer.files);
    },
  };

  return { inputRef, open, handleFiles, dropzoneProps, isDragging, isChecking, error, notice };
}
