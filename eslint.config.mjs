import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";
import { strict } from "eslint-plugin-boundaries/config";
import checkFile from "eslint-plugin-check-file";

const anything = { to: { element: { type: "*" } } };
const to = (...type) => ({ to: { element: { type } } });

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}", ".storybook/**/*.{ts,tsx}"],
    plugins: { boundaries, "check-file": checkFile },
    settings: {
      ...strict.settings,
      "import/resolver": { typescript: { alwaysTryTypes: true, project: "./tsconfig.json" } },
      "boundaries/include": ["src/**/*", ".storybook/**/*"],
      "boundaries/legacy-templates": false,
      "boundaries/elements": [
        { type: "app", pattern: "src/app", partialMatch: false },
        { type: "kyc-step", pattern: "src/components/kyc/steps/*", capture: ["step"], partialMatch: false },
        { type: "kyc", pattern: "src/components/kyc", partialMatch: false },
        { type: "layout", pattern: "src/components/layout", partialMatch: false },
        { type: "ui", pattern: "src/components/ui", partialMatch: false },
        { type: "hooks", pattern: "src/hooks", partialMatch: false },
        { type: "services", pattern: "src/services", partialMatch: false },
        { type: "lib", pattern: "src/lib", partialMatch: false },
        { type: "i18n", pattern: "src/i18n", partialMatch: false },
        { type: "test-support", pattern: "src/test", partialMatch: false },
        { type: "next-root", pattern: "src", partialMatch: false },
      ],
      "boundaries/files": [
        { pattern: "src/**/*.test.{ts,tsx}", category: "test" },
        { pattern: "src/**/*.stories.tsx", category: "story" },
        { pattern: ".storybook/**", category: "storybook" },
      ],
    },
    rules: {
      ...strict.rules,
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            { from: { element: { type: ["app", "next-root"] } }, allow: to("kyc", "kyc-step", "layout", "ui", "hooks", "services", "lib", "i18n") },
            { from: { element: { type: "layout" } }, allow: to("ui", "hooks", "lib", "i18n") },
            { from: { element: { type: "kyc" } }, allow: to("kyc", "kyc-step", "layout", "ui", "hooks", "lib", "i18n") },
            { from: { element: { type: "kyc-step" } }, allow: to("kyc", "ui", "hooks", "lib", "i18n") },
            {
              from: { element: { type: ["kyc", "kyc-step"] } },
              allow: { to: { element: { type: "services" } }, dependency: { kind: "type" } },
            },
            { from: { element: { type: "ui" } }, allow: to("ui", "hooks", "lib", "i18n") },
            { from: { element: { type: "hooks" } }, allow: to("hooks", "services", "lib", "i18n") },
            { from: { element: { type: "services" } }, allow: to("services", "lib") },
            { from: { element: { type: "i18n" } }, allow: to("i18n", "lib") },
            { from: { element: { type: "lib" } }, allow: to("lib") },
            { from: { element: { type: "test-support" } }, allow: anything },
            {
              disallow: { to: [{ element: { type: "test-support" } }, { file: { categories: "test" } }] },
              message: "Production code must not import test files or src/test",
            },
            { from: { file: { categories: ["test", "story"] } }, allow: anything },
            { from: { file: { categories: "storybook" } }, allow: anything },
            { from: { file: { categories: "test" } }, allow: { to: { file: { categories: "storybook" } } } },
          ],
        },
      ],
      // Every src file matches an element (next-root is the catch-all), so this rule only fires on npm packages.
      "boundaries/no-ignored-dependencies": "off",
      "import/no-cycle": "error",
      "check-file/filename-naming-convention": ["error", { "src/**/*.{ts,tsx}": "KEBAB_CASE" }, { ignoreMiddleExtensions: true }],
      "check-file/folder-naming-convention": ["error", { "src/!(app)/**/": "KEBAB_CASE" }],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "coverage/**", "playwright-report/**", "test-results/**", ".specify/**", "storybook-static/**"]),
]);
