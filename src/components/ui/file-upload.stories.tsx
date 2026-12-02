import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import type { AttachedFile } from "@/lib/validation/file";
import { attached } from "@/test/fixtures";
import { FileUpload, type FileUploadProps } from "./file-upload";

function StatefulFileUpload({ value: initial, onChange, ...props }: FileUploadProps) {
  const [value, setValue] = useState<AttachedFile | null>(initial);
  return (
    <FileUpload
      {...props}
      value={value}
      onChange={(file) => {
        setValue(file);
        onChange(file);
      }}
    />
  );
}

const meta = {
  title: "UI/FileUpload",
  component: FileUpload,
  args: {
    id: "proof",
    label: "Proof of address",
    description: "A utility bill or bank statement from the last 3 months.",
    value: null,
    onChange: fn(),
    required: true,
  },
  render: (args) => <StatefulFileUpload {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          "Drag-and-drop or click to choose a PDF, JPG or PNG up to 5 MB. The type is checked by the file's first bytes. Images show a preview; any file can be replaced or removed.",
      },
    },
  },
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithPdf: Story = { args: { value: attached("pdf", "electricity-bill.pdf") } };
export const WithImage: Story = { args: { id: "front", label: "Front of the document", description: undefined, value: attached("png", "rg-front.png") } };
export const WithError: Story = { args: { error: "Choose a PDF, JPG or PNG file." } };
export const CameraCapture: Story = { args: { id: "selfie", label: "Selfie photo", accept: ["jpeg", "png"], capture: "user", description: undefined } };
