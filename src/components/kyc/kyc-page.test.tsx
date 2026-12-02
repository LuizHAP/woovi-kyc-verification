import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { KycPage } from "./kyc-page";

describe("KycPage", () => {
  it("frames the verification flow with its title and privacy note", () => {
    renderWithProviders(<KycPage />);
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main");
    expect(screen.getByRole("heading", { level: 1, name: "Verify your identity" })).toBeInTheDocument();
    expect(screen.getByText(/It takes about 5 minutes/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Personal information" })).toBeInTheDocument();
    expect(screen.getByText("Your data stays in this browser. Nothing is sent to a server in this demo.")).toBeInTheDocument();
  });
});
