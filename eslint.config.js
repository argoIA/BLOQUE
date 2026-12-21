import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores(["**/.next/**", "**/dist/**", "**/next-env.d.ts"]),
  {
    files: ["apps/api/**/*.ts"],
    extends: [tseslint.configs.recommended],
  },
  {
    files: ["apps/web/**/*.{ts,tsx}"],
    extends: [nextVitals, tseslint.configs.recommended],
    settings: { next: { rootDir: "apps/web" }, react: { version: "19" } },
    rules: { "react/jsx-pascal-case": "error" },
  },
  {
    files: ["apps/web/src/components/**/*.tsx", "apps/web/src/app/**/components/**/*.tsx"],
    rules: {
      "@typescript-eslint/naming-convention": [
        "error",
        { selector: "function", modifiers: ["exported"], format: ["PascalCase"] },
      ],
    },
  },
  {
    files: ["**/*.{js,ts,tsx}"],
    ignores: ["**/*.test.{ts,tsx}"],
    rules: { "max-lines": ["error", 200] },
  },
]);
