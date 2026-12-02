import { describe, expect, it } from "vitest";
import { attached, identityFixture } from "@/test/fixtures";
import { emptyIdentity, hasBackSide, identitySchema, normalizeDocumentNumber } from "./identity";
import { errorsOf } from "./schema-test-utils";

describe("identitySchema", () => {
  it("accepts an RG with both sides", () => {
    expect(errorsOf(identitySchema, identityFixture())).toEqual({});
  });

  it("requires every field", () => {
    expect(errorsOf(identitySchema, emptyIdentity)).toEqual({
      documentType: "errors.required",
      cpf: "errors.required",
      documentNumber: "errors.required",
      documentFront: "errors.file.required",
    });
  });

  it("rejects an invalid CPF", () => {
    expect(errorsOf(identitySchema, { ...identityFixture(), cpf: "123.456.789-00" }).cpf).toBe("errors.cpf.invalid");
  });

  it.each([
    ["passport", "AB12345", true],
    ["passport", "AB12", false],
    ["drivers_license", "12345678901", true],
    ["drivers_license", "1234567890A", false],
    ["rg", "12.345.678-9", true],
    ["rg", "1234", false],
  ] as const)("%s number %s valid=%s", (documentType, documentNumber, valid) => {
    const errors = errorsOf(identitySchema, { ...identityFixture(), documentType, documentNumber });
    expect(errors.documentNumber).toBe(valid ? undefined : "errors.documentNumber.invalid");
  });

  it("requires the back side for RG and driver's license only", () => {
    const front = attached("png");
    expect(errorsOf(identitySchema, { ...identityFixture(), documentBack: null }).documentBack).toBe("errors.file.required");
    expect(
      errorsOf(identitySchema, { ...identityFixture(), documentType: "passport", documentNumber: "AB123456", documentFront: front, documentBack: null }),
    ).toEqual({});
  });

  it("drops a back side left over from another document type", () => {
    const parsed = identitySchema.parse({ ...identityFixture(), documentType: "passport", documentNumber: "ab-123456" });
    expect(parsed.documentBack).toBeNull();
    expect(parsed.documentNumber).toBe("AB123456");
  });

  it("knows which documents have a back side", () => {
    expect(hasBackSide("rg")).toBe(true);
    expect(hasBackSide("drivers_license")).toBe(true);
    expect(hasBackSide("passport")).toBe(false);
    expect(hasBackSide("")).toBe(false);
    expect(normalizeDocumentNumber("12.345.678-9")).toBe("123456789");
  });
});
