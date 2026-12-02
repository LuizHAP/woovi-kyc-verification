import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Input } from "./input";

const meta = {
  title: "UI/Input",
  component: Input,
  args: { "aria-label": "Full name", placeholder: "Maria Silva" },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = { args: { defaultValue: "Maria Silva" } };
export const Invalid: Story = { args: { defaultValue: "Maria", "aria-invalid": true } };
export const Disabled: Story = { args: { defaultValue: "Maria Silva", disabled: true } };
export const Monospace: Story = { args: { "aria-label": "CPF", defaultValue: "529.982.247-25", className: "font-mono" } };
