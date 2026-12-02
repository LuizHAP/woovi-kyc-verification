import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeFile } from "@/test/fixtures";
import { ObjectUrlImage } from "./object-url-image";

afterEach(() => vi.restoreAllMocks());

describe("ObjectUrlImage", () => {
  it("shows the file through an object URL and revokes it on change and unmount", () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValueOnce("blob:1").mockReturnValueOnce("blob:2");
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const { rerender, unmount } = render(<ObjectUrlImage file={makeFile("png")} alt="preview" />);
    expect(screen.getByRole("img", { name: "preview" })).toHaveAttribute("src", "blob:1");

    rerender(<ObjectUrlImage file={makeFile("jpeg")} alt="preview" />);
    expect(revoke).toHaveBeenCalledWith("blob:1");
    expect(screen.getByRole("img", { name: "preview" })).toHaveAttribute("src", "blob:2");

    unmount();
    expect(revoke).toHaveBeenCalledWith("blob:2");
  });
});
