import { describe, expect, it } from "vitest";
import { MAX_FILE_SIZE_BYTES, detectFileKind, validateFile } from "./file";

const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46];

function fileOf(bytes: number[], name: string, type: string, padTo = bytes.length) {
  const data = new Uint8Array(padTo);
  data.set(bytes);
  return new File([data], name, { type });
}

describe("detectFileKind", () => {
  it.each([
    [PDF, "pdf"],
    [PNG, "png"],
    [JPEG, "jpeg"],
  ] as const)("detects %#", async (bytes, kind) => {
    expect(await detectFileKind(fileOf([...bytes], "x", ""))).toBe(kind);
  });

  it("rejects a text file renamed to .png", async () => {
    const file = new File(["hello world"], "fake.png", { type: "image/png" });
    expect(await detectFileKind(file)).toBeNull();
  });
});

describe("validateFile", () => {
  it("accepts a file of exactly 5 MB", async () => {
    const result = await validateFile(fileOf(PNG, "a.png", "image/png", MAX_FILE_SIZE_BYTES));
    expect(result).toMatchObject({ ok: true, file: { name: "a.png", kind: "png", size: MAX_FILE_SIZE_BYTES } });
  });

  it("rejects a file one byte over 5 MB", async () => {
    const result = await validateFile(fileOf(PDF, "a.pdf", "application/pdf", MAX_FILE_SIZE_BYTES + 1));
    expect(result).toEqual({ ok: false, error: "errors.file.size" });
  });

  it("rejects an unsupported format", async () => {
    const docx = fileOf([0x50, 0x4b, 0x03, 0x04], "a.docx", "application/vnd.openxmlformats");
    expect(await validateFile(docx)).toEqual({ ok: false, error: "errors.file.type" });
  });

  it("rejects a kind outside the accepted list", async () => {
    const result = await validateFile(fileOf(PDF, "a.pdf", "application/pdf"), { accept: ["jpeg", "png"] });
    expect(result).toEqual({ ok: false, error: "errors.file.type" });
  });
});
