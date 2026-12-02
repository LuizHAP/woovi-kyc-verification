import { describe, expect, it } from "vitest";
import { formatCep } from "./cep";

describe("formatCep", () => {
  it.each([
    ["", ""],
    ["0131", "0131"],
    ["01310", "01310"],
    ["013101", "01310-1"],
    ["01310100", "01310-100"],
    ["01310-1009", "01310-100"],
  ])("%s → %s", (input, expected) => {
    expect(formatCep(input)).toBe(expected);
  });
});
