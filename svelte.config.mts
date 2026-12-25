import type { CompileOptions } from 'svelte/compiler';

// Used by Vite, svelte-check and the Svelte editor extension
const config: { compilerOptions: CompileOptions } = {
  compilerOptions: {
    warningFilter: (warning) => !warning.code.startsWith('a11y'),
  },
};

export default config;
