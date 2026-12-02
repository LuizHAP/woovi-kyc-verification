import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { Combobox, type ComboboxProps } from "./combobox";
import { Label } from "./label";

const COUNTRIES = [
  { value: "AR", label: "Argentina" },
  { value: "BR", label: "Brazil" },
  { value: "CL", label: "Chile" },
  { value: "PT", label: "Portugal" },
  { value: "US", label: "United States" },
];

function StatefulCombobox({ value: initial, onChange, ...props }: ComboboxProps) {
  const [value, setValue] = useState(initial);
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <Label htmlFor={props.id}>Country of residence</Label>
      <Combobox
        {...props}
        value={value}
        onChange={(next) => {
          setValue(next);
          onChange(next);
        }}
      />
    </div>
  );
}

const meta = {
  title: "UI/Combobox",
  component: Combobox,
  args: {
    id: "country",
    value: "",
    onChange: fn(),
    options: COUNTRIES,
    placeholder: "Select a country",
    searchPlaceholder: "Search country…",
    emptyText: "No country found.",
  },
  render: (args) => <StatefulCombobox {...args} />,
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Selected: Story = { args: { value: "BR" } };
export const Invalid: Story = { args: { "aria-invalid": true } };
