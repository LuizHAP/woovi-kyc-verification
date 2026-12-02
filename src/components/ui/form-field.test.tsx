import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FormField } from "./form-field";

describe("FormField", () => {
  it("labels the control and links help and error text", () => {
    render(
      <FormField id="email" label="Email" description="We never share it" error="Enter a valid email" required>
        {(props) => <input {...props} />}
      </FormField>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription("We never share it Enter a valid email");
    expect(screen.getByText("Enter a valid email")).toBeVisible();
  });

  it("is valid without an error", () => {
    render(
      <FormField id="name" label="Name">
        {(props) => <input {...props} />}
      </FormField>,
    );
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input).toHaveAttribute("aria-invalid", "false");
    expect(input).not.toBeRequired();
    expect(input).not.toHaveAttribute("aria-describedby");
  });

  it("renders a status line after the description", () => {
    render(
      <FormField id="email" label="Email" status={<span>Checking email…</span>}>
        {(props) => <input {...props} />}
      </FormField>,
    );
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAccessibleDescription("Checking email…");
  });
});
