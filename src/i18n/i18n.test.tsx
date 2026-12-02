import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "./i18n-provider";
import { useTranslation } from "./use-translation";

function Probe() {
  const { t, locale, setLocale } = useTranslation();
  return (
    <>
      <p>{t("app.title")}</p>
      <p>{t("stepper.compact", { current: 2, total: 5 })}</p>
      <button type="button" onClick={() => setLocale(locale === "en" ? "pt-BR" : "en")}>
        switch
      </button>
    </>
  );
}

describe("i18n", () => {
  it("renders English by default and interpolates params", () => {
    render(<I18nProvider><Probe /></I18nProvider>);
    expect(screen.getByText("Verify your identity")).toBeInTheDocument();
    expect(screen.getByText("Step 2 of 5")).toBeInTheDocument();
  });

  it("switches to Brazilian Portuguese, persists it and updates the html lang", async () => {
    render(<I18nProvider><Probe /></I18nProvider>);
    await userEvent.click(screen.getByRole("button", { name: "switch" }));
    expect(screen.getByText("Verifique sua identidade")).toBeInTheDocument();
    expect(screen.getByText("Etapa 2 de 5")).toBeInTheDocument();
    expect(window.localStorage.getItem("kyc-locale")).toBe("pt-BR");
    expect(document.documentElement.lang).toBe("pt-BR");
  });

  it("reads the saved locale", () => {
    window.localStorage.setItem("kyc-locale", "pt-BR");
    render(<I18nProvider><Probe /></I18nProvider>);
    expect(screen.getByText("Verifique sua identidade")).toBeInTheDocument();
  });

  it("ignores an unknown saved locale", () => {
    window.localStorage.setItem("kyc-locale", "fr");
    render(<I18nProvider><Probe /></I18nProvider>);
    expect(screen.getByText("Verify your identity")).toBeInTheDocument();
  });

  it("follows a locale change made in another tab", () => {
    render(<I18nProvider><Probe /></I18nProvider>);
    act(() => {
      window.localStorage.setItem("kyc-locale", "pt-BR");
      window.dispatchEvent(new StorageEvent("storage", { key: "kyc-locale" }));
    });
    expect(screen.getByText("Verifique sua identidade")).toBeInTheDocument();
  });
});
