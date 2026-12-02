import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "./alert";

const ICONS = { default: Info, info: Info, success: CircleCheck, warning: TriangleAlert, destructive: CircleAlert };

const meta = {
  title: "UI/Alert",
  component: Alert,
  args: { variant: "info" },
  argTypes: { variant: { control: "select", options: Object.keys(ICONS) } },
  render: ({ variant = "default", ...args }) => {
    const Icon = ICONS[variant as keyof typeof ICONS];
    return (
      <Alert variant={variant} {...args}>
        <Icon aria-hidden="true" />
        <AlertTitle>Draft restored</AlertTitle>
        <AlertDescription>We brought back what you typed last time. Files need to be attached again.</AlertDescription>
      </Alert>
    );
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InfoAlert: Story = { name: "Info" };
export const Success: Story = { args: { variant: "success" } };
export const Warning: Story = { args: { variant: "warning" } };
export const Destructive: Story = { args: { variant: "destructive", role: "alert" } };
