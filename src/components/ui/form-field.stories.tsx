import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FormField } from "./form-field";
import { Input } from "./input";

const meta = {
  title: "UI/FormField",
  component: FormField,
  args: {
    id: "email",
    label: "Email",
    required: true,
    children: (props) => <Input {...props} type="email" placeholder="name@example.com" />,
  },
  parameters: {
    docs: {
      description: {
        component:
          "Label, help text, status line and error for one control. The control is a render prop that receives `id`, `aria-describedby`, `aria-invalid` and `aria-required`, so any input can be wired the same way.",
      },
    },
  },
} satisfies Meta<typeof FormField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithDescription: Story = { args: { id: "birth", label: "Date of birth", description: "You must be 18 or older." } };
export const WithStatus: Story = { args: { status: <span className="text-success">Email available</span> } };
export const WithError: Story = { args: { error: "This email is already registered." } };
export const Optional: Story = { args: { required: false, label: "Middle name" } };
