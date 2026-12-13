import js from "@eslint/js"
import expoConfig from "eslint-config-expo/flat"
import boundaries from "eslint-plugin-boundaries"
import checkFile from "eslint-plugin-check-file"
import perfectionist from "eslint-plugin-perfectionist"
import { defineConfig } from "eslint/config"
import globals from "globals"
import { dirname } from "node:path"
import { fileURLToPath } from "node:url"
import tseslint from "typescript-eslint"

const tsconfigRootDir = dirname(fileURLToPath(import.meta.url))

export default defineConfig(
  {
    ignores: [
      "node_modules",
      ".expo",
      "dist",
      "web-build",
      "android",
      "ios",
      "coverage",
    ],
  },
  expoConfig,
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: {
      perfectionist,
    },
    languageOptions: {
      parserOptions: {
        tsconfigRootDir,
      },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
      "perfectionist/sort-imports": [
        "warn",
        {
          type: "alphabetical",
          order: "asc",
          ignoreCase: true,
          newlinesBetween: 1,
          internalPattern: ["^@/.+"],
          groups: [
            "side-effect",
            ["builtin", "external"],
            "internal",
            ["parent", "sibling", "index"],
            ["type-builtin", "type-external"],
            "type-internal",
            ["type-parent", "type-sibling", "type-index"],
            "unknown",
          ],
        },
      ],
      "perfectionist/sort-named-imports": [
        "warn",
        { type: "alphabetical", order: "asc", ignoreCase: true },
      ],
      "perfectionist/sort-exports": [
        "warn",
        { type: "alphabetical", order: "asc", ignoreCase: true },
      ],
      "perfectionist/sort-named-exports": [
        "warn",
        { type: "alphabetical", order: "asc", ignoreCase: true },
      ],
    },
  },
  {
    // FSD 의존 방향: app > widgets > features > entities > shared|types
    // Expo Router의 src/app 이 웹 프로젝트의 app + routes 역할을 함께 한다.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["**/*.test.{ts,tsx}"],
    plugins: {
      boundaries,
    },
    settings: {
      "boundaries/elements": [
        { type: "app", pattern: "src/app" },
        { type: "widgets", pattern: "src/widgets/*", capture: ["slice"] },
        { type: "features", pattern: "src/features/*", capture: ["slice"] },
        { type: "entities", pattern: "src/entities/*", capture: ["slice"] },
        { type: "shared", pattern: "src/shared" },
        { type: "types", pattern: "src/types" },
      ],
      "boundaries/include": ["src/**/*"],
      "import/resolver": {
        typescript: {
          project: "tsconfig.json",
        },
      },
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            {
              from: [{ element: { type: "app" } }],
              allow: [
                { to: { element: { type: "app" } } },
                { to: { element: { type: "widgets" } } },
                { to: { element: { type: "features" } } },
                { to: { element: { type: "entities" } } },
                { to: { element: { type: "shared" } } },
                { to: { element: { type: "types" } } },
              ],
            },
            {
              from: [{ element: { type: "widgets" } }],
              allow: [
                {
                  to: {
                    element: {
                      type: "widgets",
                      captured: { slice: "{{ from.element.captured.slice }}" },
                    },
                  },
                },
                { to: { element: { type: "features" } } },
                { to: { element: { type: "entities" } } },
                { to: { element: { type: "shared" } } },
                { to: { element: { type: "types" } } },
              ],
            },
            {
              from: [{ element: { type: "features" } }],
              allow: [
                {
                  to: {
                    element: {
                      type: "features",
                      captured: { slice: "{{ from.element.captured.slice }}" },
                    },
                  },
                },
                { to: { element: { type: "entities" } } },
                { to: { element: { type: "shared" } } },
                { to: { element: { type: "types" } } },
              ],
            },
            {
              from: [{ element: { type: "entities" } }],
              allow: [
                {
                  to: {
                    element: {
                      type: "entities",
                      captured: { slice: "{{ from.element.captured.slice }}" },
                    },
                  },
                },
                { to: { element: { type: "shared" } } },
                { to: { element: { type: "types" } } },
              ],
            },
            {
              from: [
                { element: { type: "shared" } },
                { element: { type: "types" } },
              ],
              allow: [
                { to: { element: { type: "shared" } } },
                { to: { element: { type: "types" } } },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/app/**/*.{ts,tsx}", "src/widgets/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/*/*", "@/features/*/**"],
              message:
                "app/widgets에서는 feature deep import 대신 @/features/<name> 공개 API(index)만 사용합니다.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    extends: [...tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir,
      },
    },
    rules: {
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } },
      ],
    },
  },
  {
    files: ["src/**/*.test.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/no-unsafe-return": "off",
      "@typescript-eslint/unbound-method": "off",
      "@typescript-eslint/require-await": "off",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/app/**"],
    plugins: { "check-file": checkFile },
    rules: {
      "check-file/filename-naming-convention": [
        "error",
        { "**/*.{ts,tsx}": "KEBAB_CASE" },
        { ignoreMiddleExtensions: true },
      ],
    },
  },
  {
    files: ["scripts/**/*.{js,mjs}"],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
  {
    files: ["eslint.config.ts"],
    rules: {
      "import/no-named-as-default-member": "off",
    },
  },
)
