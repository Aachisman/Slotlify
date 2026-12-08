import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["node_modules", "coverage"] },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.node,
    },
    rules: {
      // Allow unused function arguments that start with _ (e.g. _req)
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
];