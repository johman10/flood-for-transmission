import globals from 'globals';
import babelParser from '@babel/eslint-parser';
import typescriptParser from '@typescript-eslint/parser';
import svelte from 'eslint-plugin-svelte';
import parser from 'svelte-eslint-parser';
import js from '@eslint/js';

export default [
  js.configs.recommended,
  ...svelte.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        __TRANSMISSION_HOST__: 'readonly',
        __TRANSMISSION_PORT__: 'readonly',
        __TRANSMISSION_USERNAME__: 'readonly',
        __TRANSMISSION_PATH__: 'readonly',
        __TRANSMISSION_PASSWORD__: 'readonly',
        __TRANSMISSION_SSL__: 'readonly',
        __ENV__: 'readonly',
      },
      parser: babelParser,
      ecmaVersion: 2021,
      sourceType: 'module',
    },

    rules: {
      'svelte/valid-compile': [
        'error',
        {
          ignoreWarnings: true,
        },
      ],
    },
  },
  {
    files: ['**/*.ts'],

    languageOptions: {
      parser: typescriptParser,
    },

    // These don't understand types and overloads, `npm run typecheck` covers them
    rules: {
      'no-redeclare': 'off',
      'no-undef': 'off',
      'no-unused-vars': 'off',
    },
  },
  {
    files: ['**/*.svelte'],

    languageOptions: {
      parser: parser,
      parserOptions: {
        parser: typescriptParser,
      },
    },

    // Parameter names in types are reported as unused otherwise
    rules: {
      'no-unused-vars': ['error', { args: 'none' }],
    },
  },
  {
    files: ['**/*.svelte.js'],

    languageOptions: {
      parser: parser,
      ecmaVersion: 2022,
    },
  },
  {
    files: ['**/*.svelte.ts'],

    languageOptions: {
      parser: parser,
      parserOptions: {
        parser: typescriptParser,
      },
      ecmaVersion: 2022,
    },
  },
];
