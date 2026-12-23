// Shared by the Rollup build, svelte-check and the Svelte editor extension
export default {
  compilerOptions: {
    warningFilter: (warning) => !warning.code.startsWith('a11y'),
  },
};
