import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { personalFixture } from "@/test/fixtures";
import { filledFlowState, withFlow } from "@/test/story-flow";
import { AddressStep } from "./address-step";

const meta = {
  title: "KYC/Steps/2 Address",
  component: AddressStep,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof AddressStep>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Brazil: Story = {
  name: "Brazil (state list and CEP mask)",
  decorators: [withFlow(filledFlowState(1))],
};

export const OtherCountry: Story = {
  name: "Other country (free text)",
  decorators: [withFlow(filledFlowState(1, { data: { personal: { ...personalFixture, country: "PT" } } }))],
};

export const Filled: Story = { decorators: [withFlow(filledFlowState(2, { currentStep: 1 }))] };
