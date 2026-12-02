import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowRight, Trash2 } from "lucide-react";
import { fn } from "storybook/test";
import { Button } from "./button";
import { Spinner } from "./spinner";

const meta = {
  title: "UI/Button",
  component: Button,
  args: { children: "Continue", onClick: fn() },
  argTypes: {
    variant: { control: "select", options: ["default", "secondary", "outline", "ghost", "destructive", "link"] },
    size: { control: "select", options: ["default", "lg", "sm", "icon"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args}>Primary</Button>
      <Button {...args} variant="secondary">
        Secondary
      </Button>
      <Button {...args} variant="outline">
        Outline
      </Button>
      <Button {...args} variant="ghost">
        Ghost
      </Button>
      <Button {...args} variant="destructive">
        Delete
      </Button>
      <Button {...args} variant="link">
        Link
      </Button>
    </div>
  ),
};

export const WithIcon: Story = {
  args: {
    children: (
      <>
        Continue
        <ArrowRight data-icon="inline-end" aria-hidden="true" />
      </>
    ),
  },
};

export const IconOnly: Story = {
  args: { variant: "ghost", size: "icon", "aria-label": "Remove file", children: <Trash2 aria-hidden="true" /> },
};

export const Loading: Story = {
  args: {
    disabled: true,
    "aria-busy": true,
    children: (
      <>
        <Spinner aria-hidden="true" />
        Submitting…
      </>
    ),
  },
};

export const Disabled: Story = { args: { disabled: true } };
