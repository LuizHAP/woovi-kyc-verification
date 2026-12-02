import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { Stepper } from "./stepper";

const steps = [
  { id: "personal", label: "Personal" },
  { id: "address", label: "Address" },
  { id: "identity", label: "Identity" },
  { id: "selfie", label: "Selfie" },
  { id: "review", label: "Review" },
];

function setup(onStepClick = vi.fn()) {
  const utils = renderWithProviders(
    <Stepper
      steps={steps}
      currentStep={1}
      completedSteps={[0]}
      isStepReachable={(index) => index <= 1}
      onStepClick={onStepClick}
    />,
  );
  return { ...utils, onStepClick };
}

describe("Stepper", () => {
  it("shows the compact progress", () => {
    setup();
    expect(screen.getByText("Step 2 of 5")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Verification progress" })).toHaveAttribute("aria-valuenow", "40");
  });

  it("marks the current step and lets the person go back to completed ones", async () => {
    const { user, onStepClick } = setup();
    const list = screen.getByRole("list", { name: "Verification progress" });
    const current = within(list).getByText("Address").closest("li");
    expect(current).toHaveAttribute("aria-current", "step");

    await user.click(within(list).getByRole("button", { name: /Personal/ }));
    expect(onStepClick).toHaveBeenCalledWith(0);
  });

  it("does not offer unreachable steps as buttons", () => {
    setup();
    const list = screen.getByRole("list", { name: "Verification progress" });
    expect(within(list).queryByRole("button", { name: /Identity/ })).toBeNull();
    expect(within(list).queryByRole("button", { name: /Address/ })).toBeNull();
  });
});
