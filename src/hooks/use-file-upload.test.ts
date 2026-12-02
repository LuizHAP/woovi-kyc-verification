import { act, renderHook, waitFor } from "@testing-library/react";
import type { DragEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import { MAX_FILE_SIZE_BYTES } from "@/lib/validation/file";
import { makeFile } from "@/test/fixtures";
import { useFileUpload } from "./use-file-upload";

function dragEvent(files: File[] = []) {
  return { preventDefault: vi.fn(), stopPropagation: vi.fn(), dataTransfer: { files, dropEffect: "none" } } as unknown as DragEvent<HTMLElement>;
}

describe("use-file-upload", () => {
  it("accepts a valid file", async () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useFileUpload({ onChange }));
    await act(() => result.current.handleFiles([makeFile("png", "id.png")]));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: "id.png", kind: "png" }));
    expect(result.current.error).toBeNull();
  });

  it("reports size and type errors without calling onChange", async () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useFileUpload({ onChange, accept: ["jpeg", "png"] }));
    await act(() => result.current.handleFiles([makeFile("png", "big.png", MAX_FILE_SIZE_BYTES + 1)]));
    expect(result.current.error).toBe("errors.file.size");
    await act(() => result.current.handleFiles([makeFile("pdf", "doc.pdf")]));
    expect(result.current.error).toBe("errors.file.typeImage");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps the first of several files and says so", async () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useFileUpload({ onChange }));
    await act(() => result.current.handleFiles([makeFile("png", "a.png"), makeFile("pdf", "b.pdf")]));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: "a.png" }));
    expect(result.current.notice).toBe("upload.multiple");
  });

  it("tracks drag state and handles a drop", async () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useFileUpload({ onChange }));
    act(() => result.current.dropzoneProps.onDragEnter(dragEvent()));
    expect(result.current.isDragging).toBe(true);
    act(() => result.current.dropzoneProps.onDragOver(dragEvent()));
    act(() => result.current.dropzoneProps.onDragLeave(dragEvent()));
    expect(result.current.isDragging).toBe(false);

    act(() => result.current.dropzoneProps.onDragEnter(dragEvent()));
    act(() => result.current.dropzoneProps.onDrop(dragEvent([makeFile("jpeg", "drop.jpg")])));
    expect(result.current.isDragging).toBe(false);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: "drop.jpg" })));
  });

  it("ignores an empty selection", async () => {
    const onChange = vi.fn();
    const { result } = renderHook(() => useFileUpload({ onChange }));
    await act(() => result.current.handleFiles([]));
    expect(onChange).not.toHaveBeenCalled();
  });
});
