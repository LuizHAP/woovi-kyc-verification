import type { DraftSnapshot } from "@/lib/draft";
import { LAST_STEP, type KycData, type PendingData, type StepIndex, type VerificationReceipt } from "@/lib/kyc";
import type { AddressValues } from "@/lib/validation/address";
import type { IdentityValues } from "@/lib/validation/identity";
import { personalInfoSchema, type PersonalInfo } from "@/lib/validation/personal-info";
import type { SelfieValues } from "@/lib/validation/selfie";

export type FlowStatus = "editing" | "submitting" | "submitted" | "failed";

export interface FlowState {
  currentStep: StepIndex;
  completedSteps: StepIndex[];
  returnToReview: boolean;
  data: KycData;
  pending: PendingData;
  status: FlowStatus;
  receipt: VerificationReceipt | null;
  draftRestored: boolean;
  revision: number;
}

type SaveStep =
  | { type: "SAVE_STEP"; step: "personal"; values: PersonalInfo }
  | { type: "SAVE_STEP"; step: "address"; values: AddressValues }
  | { type: "SAVE_STEP"; step: "identity"; values: IdentityValues }
  | { type: "SAVE_STEP"; step: "selfie"; values: SelfieValues };

type UpdatePending = {
  [K in keyof PendingData]-?: { type: "UPDATE_PENDING"; step: K; values: NonNullable<PendingData[K]> };
}[keyof PendingData];

export type FlowAction =
  | SaveStep
  | UpdatePending
  | { type: "NEXT" }
  | { type: "BACK" }
  | { type: "GO_TO_STEP"; step: StepIndex }
  | { type: "EDIT_FROM_REVIEW"; step: StepIndex }
  | { type: "CLEAR_STEP" }
  | { type: "RESET" }
  | { type: "SUBMIT_START" }
  | { type: "SUBMIT_SUCCESS"; receipt: VerificationReceipt }
  | { type: "SUBMIT_FAILURE" }
  | { type: "RESTORE_DRAFT"; draft: DraftSnapshot }
  | { type: "DISMISS_DRAFT_NOTICE" };

export const initialFlowState: FlowState = {
  currentStep: 0,
  completedSteps: [],
  returnToReview: false,
  data: {},
  pending: {},
  status: "editing",
  receipt: null,
  draftRestored: false,
  revision: 0,
};

const STEP_INDEX = { personal: 0, address: 1, identity: 2, selfie: 3 } as const;
const DATA_KEYS = ["personal", "address", "identity", "selfie"] as const;

function withStep(steps: StepIndex[], step: StepIndex): StepIndex[] {
  return steps.includes(step) ? steps : [...steps, step].sort((a, b) => a - b);
}

function firstIncomplete(completed: StepIndex[]): StepIndex {
  for (let step = 0; step < LAST_STEP; step += 1) {
    if (!completed.includes(step as StepIndex)) return step as StepIndex;
  }
  return LAST_STEP;
}

export function canGoTo(state: Pick<FlowState, "currentStep" | "completedSteps">, step: StepIndex): boolean {
  if (step <= state.currentStep) return true;
  for (let previous = 0; previous < step; previous += 1) {
    if (!state.completedSteps.includes(previous as StepIndex)) return false;
  }
  return true;
}

function restoreDraft(state: FlowState, draft: DraftSnapshot): FlowState {
  const personal = personalInfoSchema.safeParse(draft.data.personal ?? {});
  const personalDone = draft.completedSteps.includes(0) && personal.success;
  const completedSteps: StepIndex[] = personalDone ? [0] : [];
  const pending: PendingData = {};
  if (!personalDone && draft.data.personal) pending.personal = draft.data.personal;
  if (draft.data.address) pending.address = draft.data.address;
  if (draft.data.identity) pending.identity = draft.data.identity;
  const requested = Math.min(Math.max(Math.trunc(draft.currentStep), 0), LAST_STEP) as StepIndex;
  return {
    ...initialFlowState,
    data: personalDone ? { personal: personal.data } : {},
    pending,
    completedSteps,
    currentStep: Math.min(requested, firstIncomplete(completedSteps)) as StepIndex,
    draftRestored: true,
    revision: state.revision + 1,
  };
}

export function flowReducer(state: FlowState, action: FlowAction): FlowState {
  if (state.status === "submitting" && action.type !== "SUBMIT_SUCCESS" && action.type !== "SUBMIT_FAILURE") {
    return state;
  }

  switch (action.type) {
    case "SAVE_STEP": {
      const pending = { ...state.pending };
      if (action.step !== "selfie") delete pending[action.step];
      return {
        ...state,
        data: { ...state.data, [action.step]: action.values },
        pending,
        completedSteps: withStep(state.completedSteps, STEP_INDEX[action.step]),
      };
    }
    case "UPDATE_PENDING":
      return { ...state, pending: { ...state.pending, [action.step]: action.values } };
    case "NEXT":
      if (state.returnToReview) return { ...state, currentStep: LAST_STEP, returnToReview: false };
      return { ...state, currentStep: Math.min(state.currentStep + 1, LAST_STEP) as StepIndex };
    case "BACK":
      return { ...state, currentStep: Math.max(state.currentStep - 1, 0) as StepIndex, returnToReview: false };
    case "GO_TO_STEP":
      return canGoTo(state, action.step) ? { ...state, currentStep: action.step, returnToReview: false } : state;
    case "EDIT_FROM_REVIEW":
      return { ...state, currentStep: action.step, returnToReview: true };
    case "CLEAR_STEP": {
      const key = DATA_KEYS.at(state.currentStep);
      if (!key) return state;
      const data = { ...state.data };
      delete data[key];
      const pending = { ...state.pending };
      delete pending[key as keyof PendingData];
      return {
        ...state,
        data,
        pending,
        completedSteps: state.completedSteps.filter((step) => step !== state.currentStep),
        revision: state.revision + 1,
      };
    }
    case "RESET":
      return { ...initialFlowState, revision: state.revision + 1 };
    case "SUBMIT_START":
      return { ...state, status: "submitting" };
    case "SUBMIT_SUCCESS":
      return { ...state, status: "submitted", receipt: action.receipt };
    case "SUBMIT_FAILURE":
      return { ...state, status: "failed" };
    case "RESTORE_DRAFT":
      if (state.status !== "editing" || state.completedSteps.length > 0) return state;
      return restoreDraft(state, action.draft);
    case "DISMISS_DRAFT_NOTICE":
      return { ...state, draftRestored: false };
  }
}
