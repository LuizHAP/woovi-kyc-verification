import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { filledFlowState, withFlow } from "@/test/story-flow";
import { FlowActions } from "./flow-actions";

const meta = {
  title: "KYC/Flow actions",
  component: FlowActions,
  parameters: { docs: { description: { component: '"Clear step" and "Start over", both behind a confirmation. Clear step is hidden on the review step.' } } },
} satisfies Meta<typeof FlowActions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OnAStep: Story = { decorators: [withFlow(filledFlowState(1))] };
export const OnReview: Story = { decorators: [withFlow(filledFlowState(4))] };
export const WhileSubmitting: Story = { decorators: [withFlow(filledFlowState(4, { status: "submitting" }))] };
