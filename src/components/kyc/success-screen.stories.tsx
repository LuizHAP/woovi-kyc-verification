import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { filledFlowState, withFlow } from "@/test/story-flow";
import { SuccessScreen } from "./success-screen";

const meta = {
  title: "KYC/Success screen",
  component: SuccessScreen,
  decorators: [
    withFlow(
      filledFlowState(4, {
        status: "submitted",
        receipt: { referenceNumber: "KYC-7F3K-92QD", submittedAt: "2026-12-02T10:30:00.000Z" },
      }),
    ),
  ],
} satisfies Meta<typeof SuccessScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Submitted: Story = {};
