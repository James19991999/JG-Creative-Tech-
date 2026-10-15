import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // App Router only (no pages/ dir). Plain <a> is intentional for the
      // client portal, which lives outside the [locale] router.
      "@next/next/no-html-link-for-pages": "off",
      // Reading localStorage/sessionStorage after mount (to stay hydration-
      // safe) is the intended pattern here; surfaced as warnings, not errors.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  {
    files: ["__tests__/**", "test-support/**", "jest.*.js", "tailwind.config.ts"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "node_modules/**", "public/sw.js"]),
]);
