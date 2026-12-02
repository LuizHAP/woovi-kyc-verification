import { describe, expect, it } from "vitest";
import { maskCpf, maskDocumentNumber } from "./mask";

describe("maskCpf", () => {
  it("keeps only the middle groups visible", () => {
    expect(maskCpf("52998224725")).toBe("***.982.247-**");
  });
});

describe("maskDocumentNumber", () => {
  it("shows only the last four characters", () => {
    expect(maskDocumentNumber("AB123456")).toBe("****3456");
  });

  it("masks short values entirely but the last character", () => {
    expect(maskDocumentNumber("1234")).toBe("***4");
  });
});
