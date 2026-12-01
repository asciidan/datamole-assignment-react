import js from "@eslint/js";
import tseslintPlugin from "@typescript-eslint/eslint-plugin";
import eslintConfigPrettier from "eslint-config-prettier";
import storybook from "eslint-plugin-storybook";
import globals from "globals";

export default [
    {
        ignores: ["dist/**", "storybook-static/**", "node_modules/**"],
    },
    js.configs.recommended,
    ...tseslintPlugin.configs["flat/recommended"],
    ...storybook.configs["flat/recommended"],
    {
        files: ["**/*.{ts,tsx}"],
        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.node,
            },
        },
        rules: {
            "max-depth": ["error", 2],
            "max-lines": ["error", { max: 300, skipBlankLines: true, skipComments: true }],
            "no-nested-ternary": "error",
            "no-else-return": "error",
            "no-unused-vars": "off",
            "@typescript-eslint/no-unused-vars": [
                "warn",
                {
                    ignoreRestSiblings: true,
                },
            ],
            "no-debugger": "warn",
            "no-console": [
                "warn",
                {
                    allow: ["warn", "error"],
                },
            ],
        },
    },
    {
        files: ["**/*.stories.{ts,tsx}"],
        rules: {
            // Starter stories import Meta/StoryObj from @storybook/react; kept as warning until Task 07 updates stories.
            "storybook/no-renderer-packages": "warn",
        },
    },
    eslintConfigPrettier,
];
