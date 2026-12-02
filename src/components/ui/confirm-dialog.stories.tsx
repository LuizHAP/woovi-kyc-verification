import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { ConfirmDialog } from "./confirm-dialog";

const meta = {
  title: "UI/ConfirmDialog",
  component: ConfirmDialog,
  args: {
    trigger: "Start over",
    title: "Start over?",
    description: "Everything you entered, including attached files, will be deleted.",
    confirmLabel: "Start over",
    cancelLabel: "Cancel",
    onConfirm: fn(),
  },
  parameters: {
    docs: {
      description: { component: "Asks before a destructive action. Focus moves into the dialog and Cancel is the safe default." },
    },
  },
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
