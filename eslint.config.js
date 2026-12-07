import js from "@eslint/js";
import parser from "@babel/eslint-parser";
import globals from "globals";
import react from "eslint-plugin-react";
export default [
  {
    ignores: [
      "**/node_modules/**",
      "example/ios/**",
      "example/android/**",
      "example/.expo/**",
      "coverage/**",
    ],
  },
  {
    ...js.configs.recommended,
    files: ["src/**/*.{ts,tsx}", "example/**/*.{ts,tsx}"],
  },
  {
    files: ["src/**/*.{ts,tsx}", "example/**/*.{ts,tsx}"],
    languageOptions: {
      parser,
      globals: { ...globals.node, ...globals.browser },
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          babelrc: false,
          configFile: false,
          parserOpts: { plugins: ["typescript", "jsx"] },
        },
      },
    },
    plugins: { react },
    settings: { react: { version: "detect" } },
    rules: {
      ...react.configs.recommended.rules,
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "no-undef": "off",
      "no-unused-vars": "off",
    },
  },
];
