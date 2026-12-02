import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { addressFixture, personalFixture } from "@/test/fixtures";
import { flowSpy, renderInFlow } from "@/test/render-flow";
import { initialFlowState, type FlowState } from "./flow-reducer";
import { FlowActions } from "./flow-actions";

const onAddress: FlowState = {
  ...initialFlowState,
  currentStep: 1,
  completedSteps: [0, 1],
  data: { personal: personalFixture, address: addressFixture() },
};

describe("FlowActions", () => {
  it("clears only the current step after confirming", async () => {
    const { user } = renderInFlow(<FlowActions />, onAddress);
    await user.click(screen.getByRole("button", { name: "Clear step" }));
    const dialog = await screen.findByRole("alertdialog", { name: "Clear this step?" });
    await user.click(within(dialog).getByRole("button", { name: "Clear step" }));
    expect(flowSpy.state.data.address).toBeUndefined();
    expect(flowSpy.state.data.personal).toEqual(personalFixture);
  });

  it("keeps everything when the dialog is cancelled", async () => {
    const { user } = renderInFlow(<FlowActions />, onAddress);
    await user.click(screen.getByRole("button", { name: "Start over" }));
    await user.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(flowSpy.state.data.address).toBeDefined();
  });

  it("starts over after confirming", async () => {
    const { user } = renderInFlow(<FlowActions />, onAddress);
    await user.click(screen.getByRole("button", { name: "Start over" }));
    await user.click(await screen.findByRole("button", { name: "Delete and start over" }));
    expect(flowSpy.state).toMatchObject({ currentStep: 0, data: {}, completedSteps: [] });
  });

  it("does not offer clearing on the review step", () => {
    renderInFlow(<FlowActions />, { ...onAddress, currentStep: 4 });
    expect(screen.queryByRole("button", { name: "Clear step" })).toBeNull();
    expect(screen.getByRole("button", { name: "Start over" })).toBeInTheDocument();
  });
});
