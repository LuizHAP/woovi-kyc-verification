import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { initialFlowState, type FlowState } from "@/components/kyc/flow-reducer";
import { makeFile, personalFixture } from "@/test/fixtures";
import { flowSpy, renderInFlow } from "@/test/render-flow";
import { AddressStep } from "./address-step";

function stateFor(country: string): FlowState {
  return { ...initialFlowState, currentStep: 1, completedSteps: [0], data: { personal: { ...personalFixture, country } } };
}

describe("AddressStep", () => {
  it("requires every field and the proof of address", async () => {
    const { user } = renderInFlow(<AddressStep />, stateFor("BR"));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findAllByText("This field is required")).toHaveLength(4);
    expect(screen.getByText("Attach a file to continue")).toBeInTheDocument();
    expect(screen.getByTestId("flow-step")).toHaveTextContent("1");
  });

  it("uses CEP and the list of states for Brazil", async () => {
    const { user } = renderInFlow(<AddressStep />, stateFor("BR"));
    const cep = screen.getByRole("textbox", { name: "CEP" });
    await user.type(cep, "01310100");
    expect(cep).toHaveValue("01310-100");
    await user.clear(cep);
    await user.type(cep, "0131");
    await user.tab();
    expect(await screen.findByText("Enter a valid CEP (00000-000)")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "State / province" })).toBeInTheDocument();
  });

  it("uses free text for other countries", () => {
    renderInFlow(<AddressStep />, stateFor("US"));
    expect(screen.getByRole("textbox", { name: "State / province" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Postal code" })).toBeInTheDocument();
  });

  it("saves the address with its proof and moves on", async () => {
    const { user } = renderInFlow(<AddressStep />, stateFor("US"));
    await user.type(screen.getByRole("textbox", { name: "Street and number" }), "500 Howard St");
    await user.type(screen.getByRole("textbox", { name: "City" }), "San Francisco");
    await user.type(screen.getByRole("textbox", { name: "State / province" }), "California");
    await user.type(screen.getByRole("textbox", { name: "Postal code" }), "94105");
    await user.upload(screen.getByLabelText(/^Proof of address/, { selector: "input" }), makeFile("pdf", "bill.pdf"));
    expect(await screen.findByText("bill.pdf")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(screen.getByTestId("flow-step")).toHaveTextContent("2"));
    expect(flowSpy.state.data.address).toMatchObject({ city: "San Francisco", postalCode: "94105", proofOfAddress: { name: "bill.pdf" } });
  });

  it("selects a Brazilian state", async () => {
    const { user } = renderInFlow(<AddressStep />, stateFor("BR"));
    await user.click(screen.getByRole("combobox", { name: "State / province" }));
    await user.click(await screen.findByRole("option", { name: "SP" }));
    expect(screen.getByRole("combobox", { name: "State / province" })).toHaveTextContent("SP");
  });

  it("uses free text when the country is not known yet", () => {
    renderInFlow(<AddressStep />, { ...initialFlowState, currentStep: 1 });
    expect(screen.getByRole("textbox", { name: "State / province" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Postal code" })).toBeInTheDocument();
  });
});
