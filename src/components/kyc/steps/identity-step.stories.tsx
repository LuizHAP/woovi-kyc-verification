import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { filledFlowState, withFlow } from "@/test/story-flow";
import { IdentityStep } from "./identity-step";

const meta = {
  title: "KYC/Steps/3 Identity",
  component: IdentityStep,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof IdentityStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = { decorators: [withFlow(filledFlowState(2))] };

export const RgWithBothSides: Story = {
  name: "RG (front and back)",
  decorators: [withFlow(filledFlowState(3, { currentStep: 2 }))],
};

export const Passport: Story = {
  name: "Passport (front only)",
  decorators: [withFlow(filledFlowState(2, { pending: { identity: { documentType: "passport", cpf: "52998224725", documentNumber: "FX123456" } } }))],
};
