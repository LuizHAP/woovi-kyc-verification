import { useEffect, type ReactElement } from "react";
import { initialFlowState, type FlowState } from "@/components/kyc/flow-reducer";
import { KycFlowProvider } from "@/components/kyc/kyc-flow-provider";
import { useMultiStepForm } from "@/components/kyc/use-multi-step-form";
import { renderWithProviders } from "./render";

export const flowSpy: { state: FlowState } = { state: initialFlowState };

function FlowProbe() {
  const { state } = useMultiStepForm();
  useEffect(() => {
    flowSpy.state = state;
  }, [state]);
  return <output data-testid="flow-step">{state.currentStep}</output>;
}

export function renderInFlow(ui: ReactElement, initialState: FlowState = initialFlowState) {
  flowSpy.state = initialState;
  return renderWithProviders(
    <KycFlowProvider initialState={initialState}>
      {ui}
      <FlowProbe />
    </KycFlowProvider>,
  );
}
