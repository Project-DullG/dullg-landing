import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Third-party distributions and the minified game build are not authored React sources.
    "public/**/vendor/three.*js",
    "public/wallbreak/game.js",
  ]),
  {
    // These standalone scripts deliberately support CommonJS under Node.
    files: [
      "games/discharge-day/tests/*.js",
      "public/assets/last-screening/{model,narrative-patch}.js",
    ],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
]);

export default eslintConfig;
