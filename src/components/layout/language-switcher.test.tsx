import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useTranslation } from "@/i18n/use-translation";
import { renderWithProviders } from "@/test/render";
import { LanguageSwitcher } from "./language-switcher";

function Title() {
  const { t } = useTranslation();
  return <h1>{t("app.title")}</h1>;
}

describe("LanguageSwitcher", () => {
  it("switches the interface language", async () => {
    const { user } = renderWithProviders(
      <>
        <LanguageSwitcher />
        <Title />
      </>,
    );
    const group = screen.getByRole("group", { name: "Language" });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Português" }));
    expect(screen.getByRole("heading", { name: "Verifique sua identidade" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Português" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("group", { name: "Idioma" })).toBeInTheDocument();
  });
});
