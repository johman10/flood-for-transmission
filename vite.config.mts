import { readFile } from 'node:fs/promises';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

// An example of config.json for the people who install the app
const configDefaults = (): Plugin => ({
  name: 'config-defaults',
  apply: 'build',
  async generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'config.json.defaults',
      source: await readFile('src/helpers/constants/defaultConfig.json'),
    });
  },
});

export default defineConfig({
  // Transmission serves the app from a subfolder
  base: './',
  // Answers with a 404 for a missing config.json, instead of index.html
  appType: 'mpa',
  // Available as import.meta.env, for example import.meta.env.TRANSMISSION_HOST
  envPrefix: ['TRANSMISSION_', 'VERSION'],
  plugins: [svelte(), configDefaults()],
  resolve: {
    tsconfigPaths: true,
    // Without this the tests load the server version of Svelte, which isn't reactive
    conditions: process.env.VITEST ? ['browser'] : undefined,
  },
  build: {
    sourcemap: true,
  },
  server: {
    port: 8080,
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'jsdom',
    // Faster than the default, and every file still gets its own page
    pool: 'vmThreads',
    setupFiles: ['test/setup.ts'],
    restoreMocks: true,
  },
});
