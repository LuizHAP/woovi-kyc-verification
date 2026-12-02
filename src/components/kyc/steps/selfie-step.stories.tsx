import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { filledFlowState, withFlow } from "@/test/story-flow";
import { SelfieStep } from "./selfie-step";

const meta = {
  title: "KYC/Steps/4 Selfie",
  component: SelfieStep,
  parameters: {
    layout: "fullscreen",
    docs: { description: { component: "Live capture with the device camera. When the camera is blocked, busy or missing, the person uploads a photo instead." } },
  },
} satisfies Meta<typeof SelfieStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Instructions: Story = { decorators: [withFlow(filledFlowState(3))] };
export const SelfieTaken: Story = { decorators: [withFlow(filledFlowState(4, { currentStep: 3 }))] };
