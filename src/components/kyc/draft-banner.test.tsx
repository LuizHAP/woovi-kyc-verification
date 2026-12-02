import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { flowSpy, renderInFlow } from "@/test/render-flow";
import { initialFlowState } from "./flow-reducer";
import { DraftBanner } from "./draft-banner";

const restored = { ...initialFlowState, draftRestored: true, pending: { personal: { fullName: "Maria" } } };

describe("DraftBanner", () => {
  it("is hidden when no draft was restored", () => {
    renderInFlow(<DraftBanner />);
    expect(screen.queryByText("Draft restored")).toBeNull();
  });

  it("discards the restored draft", async () => {
    const { user } = renderInFlow(<DraftBanner />, restored);
    expect(screen.getByText("Draft restored")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Discard draft" }));
    expect(flowSpy.state).toMatchObject({ pending: {}, draftRestored: false });
    expect(screen.queryByText("Draft restored")).toBeNull();
  });

  it("can be dismissed keeping the draft", async () => {
    const { user } = renderInFlow(<DraftBanner />, restored);
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(flowSpy.state).toMatchObject({ pending: { personal: { fullName: "Maria" } }, draftRestored: false });
  });
});
