import { describe, expect, it } from "vitest";
import { isValidCpf } from "./cpf";

describe("isValidCpf", () => {
  it.each([
    ["52998224725", true],
    ["529.982.247-25", true],
    ["11144477735", true],
    ["12345678900", false],
    ["123.456.789-00", false],
    ["11111111111", false],
    ["00000000000", false],
    ["5299822472", false],
    ["529982247250", false],
    ["", false],
  ])("%s → %s", (value, expected) => {
    expect(isValidCpf(value)).toBe(expected);
  });
});
