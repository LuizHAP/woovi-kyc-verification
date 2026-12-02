import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { flowState, withFlow } from "@/test/story-flow";
import { personalFixture } from "@/test/fixtures";
import { PersonalInfoStep } from "./personal-info-step";

const meta = {
  title: "KYC/Steps/1 Personal information",
  component: PersonalInfoStep,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof PersonalInfoStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = { decorators: [withFlow(flowState())] };

export const Filled: Story = {
  decorators: [withFlow(flowState({ data: { personal: personalFixture }, completedSteps: [0] }))],
};

export const RegisteredEmail: Story = {
  name: "Email already registered",
  decorators: [withFlow(flowState({ pending: { personal: { ...personalFixture, email: "taken@example.com" } } }))],
};
