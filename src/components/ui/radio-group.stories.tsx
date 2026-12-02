import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Label } from "./label";
import { RadioGroup, RadioGroupItem } from "./radio-group";

const OPTIONS = [
  ["passport", "Passport"],
  ["drivers_license", "Driver's license"],
  ["rg", "RG"],
] as const;

const meta = {
  title: "UI/RadioGroup",
  component: RadioGroup,
  args: { "aria-label": "Document type", defaultValue: "rg" },
  render: (args) => (
    <RadioGroup {...args}>
      {OPTIONS.map(([value, label]) => (
        <div key={value} className="flex items-center gap-3">
          <RadioGroupItem id={`doc-${value}`} value={value} />
          <Label htmlFor={`doc-${value}`}>{label}</Label>
        </div>
      ))}
    </RadioGroup>
  ),
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NothingSelected: Story = { args: { defaultValue: undefined } };
export const Disabled: Story = { args: { disabled: true } };
