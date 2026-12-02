import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { filledFlowState, withFlow } from "@/test/story-flow";
import { ReviewStep } from "./review-step";

const meta = {
  title: "KYC/Steps/5 Review",
  component: ReviewStep,
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: "Summary with masked CPF and document number, an Edit button per section, terms acceptance and submit." } },
  },
} satisfies Meta<typeof ReviewStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReadyToSubmit: Story = { decorators: [withFlow(filledFlowState(4))] };
export const Submitting: Story = { decorators: [withFlow(filledFlowState(4, { status: "submitting" }))] };
export const SubmissionFailed: Story = { decorators: [withFlow(filledFlowState(4, { status: "failed" }))] };
