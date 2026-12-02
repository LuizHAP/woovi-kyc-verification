import { fireEvent, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { MAX_FILE_SIZE_BYTES, type AttachedFile } from "@/lib/validation/file";
import { makeFile } from "@/test/fixtures";
import { renderWithProviders } from "@/test/render";
import { FileUpload } from "./file-upload";

function Harness({ onChange = vi.fn(), error }: { onChange?: (file: AttachedFile | null) => void; error?: string }) {
  const [value, setValue] = useState<AttachedFile | null>(null);
  return (
    <FileUpload
      id="proof"
      label="Proof of address"
      description="PDF, JPG or PNG, up to 5 MB"
      value={value}
      error={error}
      onChange={(file) => {
        setValue(file);
        onChange(file);
      }}
    />
  );
}

const input = () => screen.getByLabelText(/^Proof of address/, { selector: "input" });

describe("FileUpload", () => {
  it("names the dropzone with its label and the whole visible prompt", () => {
    renderWithProviders(<Harness />);
    expect(screen.getByRole("button", { name: "Proof of address Drag a file here or browse files" })).toBeInTheDocument();
  });

  it("exposes a single control to assistive technology, carrying the error state", () => {
    renderWithProviders(<Harness error="Attach a file to continue" />);
    const controls = screen.getAllByRole("button", { name: /^Proof of address/ });
    expect(controls).toHaveLength(1);
    expect(controls[0]).toHaveAttribute("aria-invalid", "true");
  });

  it("previews an accepted image with name, size and a remove action", async () => {
    const onChange = vi.fn();
    const { user } = renderWithProviders(<Harness onChange={onChange} />);
    await user.upload(input(), makeFile("png", "bill.png", 1024 * 1024));
    expect(await screen.findByText("bill.png")).toBeInTheDocument();
    expect(screen.getByText("1 MB")).toBeInTheDocument();
    expect(await screen.findByRole("img", { name: "bill.png" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove bill.png" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(screen.queryByText("bill.png")).toBeNull();
  });

  it("shows a PDF with an icon instead of a thumbnail", async () => {
    const { user } = renderWithProviders(<Harness />);
    await user.upload(input(), makeFile("pdf", "bill.pdf"));
    expect(await screen.findByText("bill.pdf")).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "bill.pdf" })).toBeNull();
    expect(screen.getByText("PDF document")).toBeInTheDocument();
  });

  it("rejects a file over 5 MB", async () => {
    const onChange = vi.fn();
    const { user } = renderWithProviders(<Harness onChange={onChange} />);
    await user.upload(input(), makeFile("pdf", "big.pdf", MAX_FILE_SIZE_BYTES + 1));
    expect(await screen.findByText("The file must be 5 MB or smaller")).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /^Proof of address/ })).toHaveAttribute("aria-invalid", "true");
  });

  it("rejects an unsupported format", async () => {
    const { user } = renderWithProviders(<Harness />);
    await user.upload(input(), new File(["PK"], "contract.docx"));
    expect(await screen.findByText("Unsupported format. Upload a PDF, JPG or PNG")).toBeInTheDocument();
  });

  it("highlights while dragging and accepts a dropped file", async () => {
    renderWithProviders(<Harness />);
    const zone = screen.getByTestId("dropzone-proof");
    fireEvent.dragEnter(zone, { dataTransfer: { files: [] } });
    expect(screen.getByText("Drop the file to upload")).toBeInTheDocument();
    fireEvent.drop(zone, { dataTransfer: { files: [makeFile("jpeg", "photo.jpg")] } });
    expect(await screen.findByText("photo.jpg")).toBeInTheDocument();
  });

  it("shows an error coming from the form", () => {
    renderWithProviders(<Harness error="Attach a file to continue" />);
    expect(screen.getByText("Attach a file to continue")).toBeInTheDocument();
  });
});
