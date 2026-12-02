import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Label } from "./label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

const STATES = ["SP", "RJ", "MG", "RS", "BA"];

const meta = {
  title: "UI/Select",
  component: Select,
  render: (args) => (
    <div className="flex max-w-xs flex-col gap-2">
      <Label htmlFor="state">State</Label>
      <Select {...args}>
        <SelectTrigger id="state" className="w-full">
          <SelectValue placeholder="Select a state" />
        </SelectTrigger>
        <SelectContent>
          {STATES.map((uf) => (
            <SelectItem key={uf} value={uf}>
              {uf}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  ),
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Placeholder: Story = {};
export const Selected: Story = { args: { defaultValue: "SP" } };
export const Disabled: Story = { args: { defaultValue: "SP", disabled: true } };
