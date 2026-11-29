import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import jsxA11y from 'eslint-plugin-jsx-a11y';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Next registers the jsx-a11y plugin but enables only a few of its rules.
  // Turn on the plugin's full recommended rule set (rules only, so the plugin
  // is not registered twice).
  { rules: jsxA11y.flatConfigs.recommended.rules },
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Local scratch and dependencies:
    '.superpowers/**',
    'test-results/**',
    'playwright-report/**',
    '.lighthouseci/**',
    'node_modules/**',
  ]),
]);

export default eslintConfig;
