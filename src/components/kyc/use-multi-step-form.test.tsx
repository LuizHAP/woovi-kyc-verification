import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { KycFlowProvider } from "@/components/kyc/kyc-flow-provider";
import { personalFixture } from "@/test/fixtures";
import { useMultiStepForm } from "./use-multi-step-form";

const wrapper = ({ children }: { children: ReactNode }) => <KycFlowProvider>{children}</KycFlowProvider>;

describe("useMultiStepForm", () => {
  it("throws outside the provider", () => {
    expect(() => renderHook(() => useMultiStepForm())).toThrow(/KycFlowProvider/);
  });

  it("saves a step and moves on", () => {
    const { result } = renderHook(() => useMultiStepForm(), { wrapper });
    act(() => result.current.completeStep("personal", personalFixture));
    expect(result.current.state.currentStep).toBe(1);
    expect(result.current.state.data.personal).toEqual(personalFixture);
    expect(result.current.isStepReachable(0)).toBe(true);
    expect(result.current.isStepReachable(2)).toBe(false);

    act(() => result.current.back());
    expect(result.current.state.currentStep).toBe(0);
    act(() => result.current.goTo(1));
    expect(result.current.state.currentStep).toBe(1);
    act(() => result.current.clearStep());
    act(() => result.current.reset());
    expect(result.current.state.currentStep).toBe(0);
    expect(result.current.state.data).toEqual({});
  });

  it("moves to the next step without saving the current one", () => {
    const { result } = renderHook(() => useMultiStepForm(), { wrapper });
    act(() => result.current.next());
    expect(result.current.state.currentStep).toBe(1);
    expect(result.current.state.completedSteps).toEqual([]);
  });
});
