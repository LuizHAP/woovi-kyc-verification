"use client";

import { createContext, useMemo, useReducer, type Dispatch, type ReactNode } from "react";
import { flowReducer, initialFlowState, type FlowAction, type FlowState } from "./flow-reducer";

export interface KycFlowContextValue {
  state: FlowState;
  dispatch: Dispatch<FlowAction>;
}

export const KycFlowContext = createContext<KycFlowContextValue | null>(null);

export function KycFlowProvider({ children, initialState = initialFlowState }: { children: ReactNode; initialState?: FlowState }) {
  const [state, dispatch] = useReducer(flowReducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <KycFlowContext.Provider value={value}>{children}</KycFlowContext.Provider>;
}
