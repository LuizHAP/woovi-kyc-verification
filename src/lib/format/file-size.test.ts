import { describe, expect, it } from "vitest";
import { formatFileSize } from "./file-size";

describe("formatFileSize", () => {
  it.each([
    [500, "500 B"],
    [1536, "1.5 KB"],
    [5 * 1024 * 1024, "5 MB"],
    [1024 * 1024 + 300 * 1024, "1.3 MB"],
  ])("%d → %s", (bytes, expected) => {
    expect(formatFileSize(bytes)).toBe(expected);
  });
});
