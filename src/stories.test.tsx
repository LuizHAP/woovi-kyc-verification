import { composeStories, setProjectAnnotations } from "@storybook/react";
import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import type { ComponentType } from "react";
import { describe, expect, it } from "vitest";
import preview from "../.storybook/preview";

type StoryModule = Parameters<typeof composeStories>[0];

// composeStories reads the project annotations when it runs, which is at collection time.
setProjectAnnotations(preview);

const modules = import.meta.glob<StoryModule>("./**/*.stories.tsx", { eager: true });
const storyFiles = Object.keys(modules).map((path) => path.replace(/^\.\//, "").replace(/\.stories\.tsx$/, ""));

const REQUIRED = [
  "components/ui/button",
  "components/ui/input",
  "components/ui/checkbox",
  "components/ui/radio-group",
  "components/ui/select",
  "components/ui/alert",
  "components/ui/form-field",
  "components/ui/file-upload",
  "components/ui/stepper",
  "components/ui/combobox",
  "components/ui/confirm-dialog",
  "components/kyc/steps/personal-info-step",
  "components/kyc/steps/address-step",
  "components/kyc/steps/identity-step",
  "components/kyc/steps/selfie-step",
  "components/kyc/steps/review-step",
  "components/kyc/success-screen",
  "components/kyc/draft-banner",
  "components/kyc/flow-actions",
  "components/kyc/liveness-guide",
];

// jsdom cannot compute colors or layout; contrast is checked by the Playwright axe scans of the app.
const AXE_OPTIONS: axe.RunOptions = {
  runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
  rules: { "color-contrast": { enabled: false } },
};

describe("Storybook", () => {
  it("documents every required component", () => {
    expect(storyFiles).toEqual(expect.arrayContaining(REQUIRED));
  });

  describe.each(Object.entries(modules))("%s", (_, module) => {
    const stories = Object.entries(composeStories(module)) as [string, ComponentType][];

    it.each(stories)("%s renders without accessibility violations", async (_name, Story) => {
      render(<Story />);
      expect(document.querySelector("[data-story-root]")?.childElementCount).toBeGreaterThan(0);
      const { violations } = await axe.run(document.body, AXE_OPTIONS);
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      expect(screen.queryByText(/something went wrong/i)).toBeNull();
    });
  });
});
