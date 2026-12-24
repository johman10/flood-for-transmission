import type { CompileOptions } from 'svelte/compiler';

// Shared by the Rollup build, svelte-check and the Svelte editor extension
const config: { compilerOptions: CompileOptions } = {
  compilerOptions: {
    warningFilter: (warning) => !warning.code.startsWith('a11y'),
  },
};

export default config;
