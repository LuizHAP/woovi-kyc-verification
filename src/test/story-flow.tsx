import type { Decorator } from "@storybook/nextjs-vite";
import { initialFlowState, type FlowState } from "@/components/kyc/flow-reducer";
import { KycFlowProvider } from "@/components/kyc/kyc-flow-provider";
import type { StepIndex } from "@/lib/kyc";
import { addressFixture, identityFixture, personalFixture, selfieFixture } from "./fixtures";

export function flowState(overrides: Partial<FlowState> = {}): FlowState {
  return { ...initialFlowState, ...overrides };
}

export function filledFlowState(currentStep: StepIndex, overrides: Partial<FlowState> = {}): FlowState {
  const steps = [0, 1, 2, 3] as const;
  return flowState({
    currentStep,
    completedSteps: steps.filter((step) => step < currentStep),
    data: {
      personal: personalFixture,
      address: currentStep > 1 ? addressFixture() : undefined,
      identity: currentStep > 2 ? identityFixture() : undefined,
      selfie: currentStep > 3 ? selfieFixture() : undefined,
    },
    ...overrides,
  });
}

export function withFlow(state: FlowState): Decorator {
  return function WithFlow(Story) {
    return (
      <KycFlowProvider initialState={state}>
        <Story />
      </KycFlowProvider>
    );
  };
}
