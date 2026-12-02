export type FileKind = "pdf" | "jpeg" | "png";

export interface AttachedFile {
  file: File;
  name: string;
  size: number;
  kind: FileKind;
}

export type FileErrorKey = "errors.file.size" | "errors.file.type";

export type FileValidationResult = { ok: true; file: AttachedFile } | { ok: false; error: FileErrorKey };

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
export const DOCUMENT_KINDS: readonly FileKind[] = ["pdf", "jpeg", "png"];
export const IMAGE_KINDS: readonly FileKind[] = ["jpeg", "png"];

export const MIME_BY_KIND: Record<FileKind, string> = {
  pdf: "application/pdf",
  jpeg: "image/jpeg",
  png: "image/png",
};

const SIGNATURES: ReadonlyArray<{ kind: FileKind; bytes: readonly number[] }> = [
  { kind: "pdf", bytes: [0x25, 0x50, 0x44, 0x46] },
  { kind: "png", bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { kind: "jpeg", bytes: [0xff, 0xd8, 0xff] },
];

function readHeader(file: Blob, length: number): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error ?? new Error("FILE_READ_FAILED"));
    reader.readAsArrayBuffer(file.slice(0, length));
  });
}

export async function detectFileKind(file: Blob): Promise<FileKind | null> {
  const header = await readHeader(file, 8);
  const match = SIGNATURES.find(({ bytes }) => bytes.every((byte, index) => header[index] === byte));
  return match?.kind ?? null;
}

export async function validateFile(
  file: File,
  { accept = DOCUMENT_KINDS, maxSizeBytes = MAX_FILE_SIZE_BYTES }: { accept?: readonly FileKind[]; maxSizeBytes?: number } = {},
): Promise<FileValidationResult> {
  if (file.size > maxSizeBytes) return { ok: false, error: "errors.file.size" };
  const kind = await detectFileKind(file);
  if (!kind || !accept.includes(kind)) return { ok: false, error: "errors.file.type" };
  return { ok: true, file: { file, name: file.name, size: file.size, kind } };
}
