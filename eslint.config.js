import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist"] },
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
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "@typescript-eslint/no-unused-vars": "off",
    },
  }
  ,
  // Test files: allow any for convenience
  {
    files: ["src/__tests__/**/*.{ts,tsx}", "e2e/**/*.ts"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/triple-slash-reference": "off",
      "react-hooks/rules-of-hooks": "off",
    },
  }
  ,
  // Pages and app-level wiring: temporarily allow any to accelerate refactor
  {
    files: ["src/pages/**/*.{ts,tsx}", "src/setupTests.ts", "src/state/**/*.{ts,tsx}", "src/state/**/*.{ts}"] ,
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
    },
  }
  ,
  // Server JS files: Node globals
  {
    files: ["server/**/*.js"],
    languageOptions: {
      globals: { ...globals.node },
    },
  }
);
