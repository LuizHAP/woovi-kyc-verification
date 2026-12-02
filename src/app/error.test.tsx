import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import RouteError from "./error";

describe("route error boundary", () => {
  it("explains the problem and offers a reload", async () => {
    const retry = vi.fn();
    const { user } = renderWithProviders(<RouteError error={new Error("boom")} retry={retry} />);
    expect(screen.getByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Reload" }));
    expect(retry).toHaveBeenCalled();
  });
});
