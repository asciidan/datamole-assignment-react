import js from "@eslint/js";
import tseslintPlugin from "@typescript-eslint/eslint-plugin";
import eslintConfigPrettier from "eslint-config-prettier";
import globals from "globals";

export default [
    {
        ignores: ["dist/**", "node_modules/**"],
    },
    js.configs.recommended,
    ...tseslintPlugin.configs["flat/recommended"],
    {
        files: ["**/*.ts"],
        languageOptions: {
            globals: {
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
                    argsIgnorePattern: "^_",
                },
            ],
            "no-debugger": "warn",
            "no-console": [
                "warn",
                {
                    allow: ["info", "warn", "error"],
                },
            ],
        },
    },
    eslintConfigPrettier,
];
