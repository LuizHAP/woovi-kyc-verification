import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { Stepper } from "./stepper";

const STEPS = [
  { id: "personal", label: "Personal" },
  { id: "address", label: "Address" },
  { id: "identity", label: "Identity" },
  { id: "selfie", label: "Selfie" },
  { id: "review", label: "Review" },
];

const meta = {
  title: "UI/Stepper",
  component: Stepper,
  args: { steps: STEPS, currentStep: 0, completedSteps: [], onStepClick: fn() },
  parameters: {
    docs: {
      description: {
        component: "Progress across the flow. Completed steps are buttons that go back to that step; below 768 px it collapses to a compact bar.",
      },
    },
  },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstStep: Story = {};
export const MidFlow: Story = { args: { currentStep: 2, completedSteps: [0, 1] } };
export const Review: Story = { args: { currentStep: 4, completedSteps: [0, 1, 2, 3] } };
export const Mobile: Story = { args: { currentStep: 2, completedSteps: [0, 1] }, globals: { viewport: { value: "mobile1" } } };
