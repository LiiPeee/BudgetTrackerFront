import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "playwright-report", "test-results"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
  {
    files: ["**/*.{test,spec}.{ts,tsx}"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.jest,
      },
    },
  },
  {
    // Playwright roda no Node; o `use` das fixtures não é o hook do React.
    files: ["e2e/**/*.{ts,mjs}", "playwright.config.ts"],
    languageOptions: { globals: { ...globals.node } },
    rules: {
      "react-hooks/rules-of-hooks": "off",
    },
  },
  {
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
  {
    // Telas e regras dependem de src/platform/ports; só os adaptadores nativos usam o Capacitor.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/platform/native/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@capacitor/*", "@capacitor-community/*", "@capawesome/*", "@capawesome-team/*"],
              message: "Use a port from src/platform/ports; only src/platform/native may import Capacitor plugins.",
            },
          ],
        },
      ],
    },
  },
);
