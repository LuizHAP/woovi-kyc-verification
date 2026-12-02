import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useStepFocus } from "./use-step-focus";

function Harness({ step }: { step: number }) {
  useStepFocus(step, `heading-${step}`);
  return (
    <h2 id={`heading-${step}`} tabIndex={-1}>
      Step {step}
    </h2>
  );
}

describe("useStepFocus", () => {
  it("does not steal focus on the first render", () => {
    render(<Harness step={1} />);
    expect(screen.getByRole("heading")).not.toHaveFocus();
  });

  it("focuses the target element when the step changes", () => {
    const { rerender } = render(<Harness step={1} />);
    rerender(<Harness step={2} />);
    expect(screen.getByRole("heading", { name: "Step 2" })).toHaveFocus();
  });
});
