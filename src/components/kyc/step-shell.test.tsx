import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StepShell } from "./step-shell";

function shell(stepNumber: number, title: string) {
  return (
    <StepShell stepNumber={stepNumber} totalSteps={5} title={title} footer={<button type="button">Continue</button>}>
      <p>content</p>
    </StepShell>
  );
}

describe("StepShell", () => {
  it("labels the section with its heading", () => {
    render(shell(2, "Address"));
    expect(screen.getByRole("region", { name: "Address" })).toBeInTheDocument();
  });
});
