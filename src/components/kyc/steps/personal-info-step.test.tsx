import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { KycFlowProvider } from "@/components/kyc/kyc-flow-provider";
import { I18nProvider } from "@/i18n/i18n-provider";
import { latestAdultBirthDate } from "@/lib/validation/age";
import { flowSpy, renderInFlow } from "@/test/render-flow";
import { PersonalInfoStep } from "./personal-info-step";

function seventeenYearsAgo() {
  const t = new Date();
  return latestAdultBirthDate(new Date(t.getFullYear() + 1, t.getMonth(), t.getDate()));
}

async function fillValid(user: ReturnType<typeof renderInFlow>["user"], email = "maria@example.com") {
  await user.type(screen.getByRole("textbox", { name: "Full name" }), "Maria Silva");
  await user.type(screen.getByRole("textbox", { name: "Email" }), email);
  await user.type(screen.getByRole("textbox", { name: "Phone" }), "11912345678");
  fireEvent.change(screen.getByLabelText(/^Date of birth/), { target: { value: "1990-05-10" } });
  await user.click(screen.getByRole("combobox", { name: "Country of residence" }));
  await user.type(screen.getByPlaceholderText("Search country…"), "brazil");
  await user.click(await screen.findByRole("option", { name: "Brazil" }));
}

describe("PersonalInfoStep", () => {
  it("shows every required error, focuses the first invalid field and stays on the step", async () => {
    const { user } = renderInFlow(<PersonalInfoStep />);
    await user.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Fix the highlighted fields to continue.");
    expect(screen.getAllByText("This field is required")).toHaveLength(5);
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveFocus();
    expect(screen.getByTestId("flow-step")).toHaveTextContent("0");
  });

  it("validates the email format when the field loses focus", async () => {
    const { user } = renderInFlow(<PersonalInfoStep />);
    await user.type(screen.getByRole("textbox", { name: "Email" }), "maria@");
    await user.tab();
    expect(await screen.findByText("Enter a valid email address")).toBeInTheDocument();
  });

  it("formats the phone as you type", async () => {
    const { user } = renderInFlow(<PersonalInfoStep />);
    await user.type(screen.getByRole("textbox", { name: "Phone" }), "11912345678");
    expect(screen.getByRole("textbox", { name: "Phone" })).toHaveValue("(11) 91234-5678");
  });

  it("blocks people under 18", async () => {
    const { user } = renderInFlow(<PersonalInfoStep />);
    await fillValid(user);
    fireEvent.change(screen.getByLabelText(/^Date of birth/), { target: { value: seventeenYearsAgo() } });
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByText("You must be at least 18 years old")).toBeInTheDocument();
    expect(screen.getByTestId("flow-step")).toHaveTextContent("0");
  });

  it("checks whether the email is already registered", async () => {
    const { user } = renderInFlow(<PersonalInfoStep />);
    await user.type(screen.getByRole("textbox", { name: "Email" }), "taken@example.com");
    expect(await screen.findByText("Checking email…")).toBeInTheDocument();
    expect(await screen.findByText("This email is already registered", {}, { timeout: 2000 })).toBeInTheDocument();
  });

  it("does not continue with a registered email", async () => {
    const { user } = renderInFlow(<PersonalInfoStep />);
    await fillValid(user, "taken@example.com");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(await screen.findByText("This email is already registered", {}, { timeout: 2000 })).toBeInTheDocument();
    expect(screen.getByTestId("flow-step")).toHaveTextContent("0");
  });

  it("saves valid data and moves to the next step", async () => {
    const { user } = renderInFlow(<PersonalInfoStep />);
    await fillValid(user);
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(screen.getByTestId("flow-step")).toHaveTextContent("1"), { timeout: 2000 });
    expect(flowSpy.state.data.personal).toEqual({
      fullName: "Maria Silva",
      email: "maria@example.com",
      phoneCountry: "BR",
      phoneNumber: "11912345678",
      birthDate: "1990-05-10",
      country: "BR",
    });
  });

  it("starts from previously saved values", () => {
    renderInFlow(<PersonalInfoStep />, {
      ...flowSpy.state,
      currentStep: 0,
      pending: { personal: { fullName: "Maria Draft" } },
      data: {},
    });
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue("Maria Draft");
  });

  it("reports what is typed so the draft can keep it", async () => {
    const { user } = renderInFlow(<PersonalInfoStep />);
    await user.type(screen.getByRole("textbox", { name: "Full name" }), "Maria");
    await waitFor(() => expect(flowSpy.state.pending.personal?.fullName).toBe("Maria"));
  });

  it("says when the email cannot be checked", async () => {
    const { user } = renderInFlow(<PersonalInfoStep />);
    await user.type(screen.getByRole("textbox", { name: "Email" }), "maria@error.example");
    expect(await screen.findByText("We couldn't check this email right now. You can still continue.", {}, { timeout: 2000 })).toBeInTheDocument();
  });

  it("leaves the date-dependent birth date limit out of the server markup", () => {
    const container = document.createElement("div");
    container.innerHTML = renderToString(
      <I18nProvider>
        <KycFlowProvider>
          <PersonalInfoStep />
        </KycFlowProvider>
      </I18nProvider>,
    );
    expect(within(container).getByLabelText(/^Date of birth/)).not.toHaveAttribute("max");

    renderInFlow(<PersonalInfoStep />);
    expect(screen.getByLabelText(/^Date of birth/)).toHaveAttribute("max", latestAdultBirthDate());
  });
});
