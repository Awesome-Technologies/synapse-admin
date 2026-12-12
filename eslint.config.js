import js from "@eslint/js";
import { flatConfigs as importConfigs } from "eslint-plugin-import-x";
import prettier from "eslint-plugin-prettier/recommended";
import unusedImports from "eslint-plugin-unused-imports";
import yml from "eslint-plugin-yml";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      ".yarn/**",
      ".pnp.*",
      "dist/**",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  tseslint.configs.stylistic,
  importConfigs.typescript,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { project: "./tsconfig.eslint.json", tsconfigRootDir: import.meta.dirname },
    },
    plugins: { "unused-imports": unusedImports },
    rules: {
      "import-x/no-extraneous-dependencies": [
        "error",
        {
          devDependencies: [
            "**/vite.config.ts",
            "**/playwright.config.ts",
            "**/e2e/**",
            "**/*.test.ts",
            "**/*.test.tsx",
          ],
        },
      ],
      "import-x/order": [
        "error",
        {
          alphabetize: { order: "asc", caseInsensitive: false },
          "newlines-between": "always",
          groups: ["external", "builtin", "internal", ["parent", "sibling", "index"]],
        },
      ],
      "unused-imports/no-unused-imports": "error",
    },
  },
  {
    // Test mocks replace third-party components and take loosely typed props.
    files: ["**/*.test.{ts,tsx}"],
    rules: { "@typescript-eslint/no-explicit-any": "off" },
  },
  {
    files: ["**/*.mjs"],
    languageOptions: { globals: globals.node },
  },
  ...yml.configs["flat/recommended"],
  {
    // GitHub Actions triggers such as `push:` and `pull_request:` are intentionally empty.
    files: ["**/*.{yml,yaml}"],
    rules: { "yml/no-empty-mapping-value": "off" },
  },
  prettier
);
