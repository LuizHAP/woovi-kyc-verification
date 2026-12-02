import { describe, expect, it } from "vitest";
import { formatCpf } from "./cpf";

describe("formatCpf", () => {
  it.each([
    ["", ""],
    ["529", "529"],
    ["5299", "529.9"],
    ["529982", "529.982"],
    ["5299822", "529.982.2"],
    ["52998224725", "529.982.247-25"],
    ["529.982.247-25", "529.982.247-25"],
    ["5299822472599", "529.982.247-25"],
  ])("%s → %s", (input, expected) => {
    expect(formatCpf(input)).toBe(expected);
  });
});
