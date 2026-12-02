import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { filledFlowState, withFlow } from "@/test/story-flow";
import { DraftBanner } from "./draft-banner";

const meta = {
  title: "KYC/Draft banner",
  component: DraftBanner,
  decorators: [withFlow(filledFlowState(1, { draftRestored: true }))],
  parameters: { docs: { description: { component: "Shown after a reload restores the typed text. Discarding asks for confirmation." } } },
} satisfies Meta<typeof DraftBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Restored: Story = {};
