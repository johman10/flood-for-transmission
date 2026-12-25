import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [svelte()],
  resolve: {
    tsconfigPaths: true,
    // Without this Node loads the server version of Svelte, which isn't reactive
    conditions: ['browser'],
  },
  // The same names as in rollup.config.mts
  define: {
    __TRANSMISSION_HOST__: 'undefined',
    __TRANSMISSION_PORT__: 'undefined',
    __TRANSMISSION_USERNAME__: 'undefined',
    __TRANSMISSION_PATH__: 'undefined',
    __TRANSMISSION_PASSWORD__: 'undefined',
    __TRANSMISSION_SSL__: 'false',
    __ENV__: '"production"',
    __VERSION__: 'undefined',
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'jsdom',
    setupFiles: ['test/setup.ts'],
    restoreMocks: true,
  },
});
