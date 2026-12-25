import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['dist']),
  js.configs.recommended,
  ts.configs.recommendedTypeChecked,
  svelte.configs.recommended,
  {
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: {
          // Not in tsconfig.json, because they don't run in the app
          allowDefaultProject: ['*.config.mjs', '*.config.mts'],
        },
        extraFileExtensions: ['.svelte'],
      },
    },
    // The rule doesn't use the warningFilter in svelte.config.mts, svelte-check
    // shows the other warnings
    rules: { 'svelte/valid-compile': ['error', { ignoreWarnings: true }] },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: { parserOptions: { parser: ts.parser } },
  },
  {
    // Plain JavaScript for a service worker, which has no types
    files: ['public/sw.js'],
    extends: [ts.configs.disableTypeChecked],
  }
);
