import type { Preview } from "@storybook/nextjs-vite";
import { useEffect, type ReactNode } from "react";
import { I18nProvider } from "../src/i18n/i18n-provider";
import { writeLocale } from "../src/i18n/locale-store";
import type { Locale } from "../src/i18n/types";
import "../src/app/globals.css";

function StoryGlobals({ theme, locale, children }: { theme: string; locale: Locale; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);
  useEffect(() => {
    writeLocale(locale);
  }, [locale]);
  return <I18nProvider>{children}</I18nProvider>;
}

const preview: Preview = {
  tags: ["autodocs"],
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      description: "Interface language",
      toolbar: {
        title: "Language",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "pt-BR", title: "Português (Brasil)" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light", locale: "en" },
  parameters: {
    layout: "padded",
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    a11y: { test: "error" },
  },
  decorators: [
    (Story, { globals }) => (
      <StoryGlobals theme={globals.theme ?? "light"} locale={(globals.locale ?? "en") as Locale}>
        <div data-story-root className="bg-background text-foreground font-sans">
          <Story />
        </div>
      </StoryGlobals>
    ),
  ],
};

export default preview;
