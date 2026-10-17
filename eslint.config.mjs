import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  globalIgnores([".next/**", ".next-v3/**", ".next-build-v3/**", ".next-square-https/**", ".next-payment-staging/**", ".local/**", ".local-data/**", "out/**", "next-env.d.ts", ".design-research/**", ".playwright-cli/**", ".impeccable/**", "playwright-report/**", "test-results/**"]),
]);
