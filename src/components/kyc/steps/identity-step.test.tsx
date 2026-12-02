import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { initialFlowState, type FlowState } from "@/components/kyc/flow-reducer";
import { addressFixture, makeFile, personalFixture } from "@/test/fixtures";
import { flowSpy, renderInFlow } from "@/test/render-flow";
import { IdentityStep } from "./identity-step";

const state: FlowState = {
  ...initialFlowState,
  currentStep: 2,
  completedSteps: [0, 1],
  data: { personal: personalFixture, address: addressFixture() },
};

const fileInput = (name: RegExp) => screen.getByLabelText(name, { selector: "input" });

describe("IdentityStep", () => {
  it("shows front and back uploads for RG and only the photo page for a passport", async () => {
    const { user } = renderInFlow(<IdentityStep />, state);
    await user.click(screen.getByRole("radio", { name: "RG (Brazilian ID)" }));
    expect(fileInput(/^Front of the document/)).toBeInTheDocument();
    expect(fileInput(/^Back of the document/)).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Passport" }));
    expect(fileInput(/^Passport photo page/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Back of the document/, { selector: "input" })).toBeNull();
  });

  it("formats and validates the CPF", async () => {
    const { user } = renderInFlow(<IdentityStep />, state);
    const cpf = screen.getByRole("textbox", { name: "CPF" });
    await user.type(cpf, "52998224725");
    expect(cpf).toHaveValue("529.982.247-25");
    await user.clear(cpf);
    await user.type(cpf, "12345678900");
    await user.tab();
    expect(await screen.findByText("Enter a valid CPF")).toBeInTheDocument();
    await user.clear(cpf);
    await user.type(cpf, "11111111111");
    await user.tab();
    expect(await screen.findByText("Enter a valid CPF")).toBeInTheDocument();
  });

  it("requires the type, CPF, number and photos", async () => {
    const { user } = renderInFlow(<IdentityStep />, state);
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findAllByText("This field is required")).toHaveLength(3);
    expect(screen.getByText("Attach a file to continue")).toBeInTheDocument();
  });

  it("does not send a back side left over from RG when the person switches to passport", async () => {
    const { user } = renderInFlow(<IdentityStep />, state);
    await user.click(screen.getByRole("radio", { name: "RG (Brazilian ID)" }));
    await user.type(screen.getByRole("textbox", { name: "CPF" }), "52998224725");
    await user.type(screen.getByRole("textbox", { name: "Document number" }), "AB123456");
    await user.upload(fileInput(/^Front of the document/), makeFile("png", "front.png"));
    await user.upload(fileInput(/^Back of the document/), makeFile("png", "back.png"));
    expect(await screen.findByText("back.png")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Passport" }));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(screen.getByTestId("flow-step")).toHaveTextContent("3"));
    expect(flowSpy.state.data.identity).toMatchObject({ documentType: "passport", cpf: "52998224725", documentNumber: "AB123456", documentBack: null });
  });
});
