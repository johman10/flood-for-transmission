/* eslint-env node */

import svelte from 'rollup-plugin-svelte';
// @ts-expect-error This plugin doesn't have types
import css from 'rollup-plugin-css-only';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import livereload from 'rollup-plugin-livereload';
import terser from '@rollup/plugin-terser';
import alias from '@rollup/plugin-alias';
import fs from 'fs/promises';
import path from 'path';
import replace from '@rollup/plugin-replace';
import json from '@rollup/plugin-json';
import dotenv from 'dotenv';
import babel from '@rollup/plugin-babel';
import * as url from 'url';
import childProcess from 'child_process';
import copy from 'rollup-plugin-copy';
import type { Plugin, RollupOptions } from 'rollup';
import svelteConfig from './svelte.config.mts';

const production = !process.env.ROLLUP_WATCH;
const __dirname = url.fileURLToPath(new URL('.', import.meta.url));

if (!production) {
  dotenv.config();
}

function serve(): Plugin {
  let server: childProcess.ChildProcess | undefined;

  function toExit() {
    if (server) server.kill(0);
  }

  return {
    name: 'serve',
    writeBundle() {
      if (server) return;
      server = childProcess.spawn('npm', ['run', 'serve', '--', '--dev'], {
        stdio: ['ignore', 'inherit', 'inherit'],
        shell: true,
      });

      process.on('SIGTERM', toExit);
      process.on('exit', toExit);
    },
  };
}

// Fills in the names of the built files, which contain a hash in production
function html(): Plugin {
  const template = path.join(__dirname, './src/index.html');

  return {
    name: 'html',
    buildStart() {
      this.addWatchFile(template);
    },
    async generateBundle(_options, bundle) {
      const files = Object.values(bundle);
      const script = files.find(
        (file) => file.type === 'chunk' && file.isEntry
      )?.fileName;
      const stylesheet = files.find((file) =>
        file.fileName.endsWith('.css')
      )?.fileName;
      if (!script || !stylesheet) {
        this.error('The script or stylesheet for index.html is missing');
      }

      const source = await fs.readFile(template, 'utf8');
      this.emitFile({
        type: 'asset',
        fileName: 'index.html',
        source: source
          .replace('__SCRIPT__', script)
          .replace('__STYLESHEET__', stylesheet),
      });
    },
  };
}

// Transmission lets browsers cache every file for a day. With a hash in the
// names, a refresh is enough to get a new version.
const fileName = production ? 'build/[name].[hash]' : 'build/[name]';

const config: RollupOptions = {
  input: 'src/main.ts',
  output: {
    sourcemap: true,
    format: 'es',
    name: 'app',
    dir: 'public',
    entryFileNames: `${fileName}.js`,
    chunkFileNames: `${fileName}.js`,
    assetFileNames: `${fileName}[extname]`,
  },
  preserveEntrySignatures: false,
  plugins: [
    babel({
      babelHelpers: 'bundled',
      babelrc: false,
      configFile: false,
      extensions: ['.ts'],
      include: ['src/**/*.ts'],
      presets: ['@babel/preset-typescript'],
    }),

    svelte({
      compilerOptions: {
        ...svelteConfig.compilerOptions,
        dev: !production,
      },
    }),

    copy({
      targets: [
        {
          src: 'src/helpers/constants/defaultConfig.json',
          dest: 'public',
          rename: 'config.json.defaults',
        },
      ],
    }),

    css({ name: 'bundle.css' }),

    html(),

    // If you have external dependencies installed from
    // npm, you'll most likely need these plugins. In
    // some cases you'll need additional configuration -
    // consult the documentation for details:
    // https://github.com/rollup/plugins/tree/master/packages/commonjs
    resolve({
      browser: true,
      extensions: ['.mjs', '.ts', '.js', '.json', '.node', '.svelte'],
      dedupe: ['svelte'],
    }),
    commonjs(),

    json(),

    alias({
      entries: [
        {
          find: '~components',
          replacement: path.join(__dirname, './src/components'),
        },
        {
          find: '~helpers',
          replacement: path.join(__dirname, './src/helpers'),
        },
        {
          find: '~types',
          replacement: path.join(__dirname, './src/types'),
        },
      ],
    }),

    replace({
      preventAssignment: true,
      exclude: 'node_modules/**',
      __TRANSMISSION_HOST__: process.env.TRANSMISSION_HOST
        ? `"${process.env.TRANSMISSION_HOST}"`
        : undefined,
      __TRANSMISSION_PORT__: process.env.TRANSMISSION_PORT
        ? `"${process.env.TRANSMISSION_PORT}"`
        : undefined,
      __TRANSMISSION_USERNAME__: process.env.TRANSMISSION_USERNAME
        ? `"${process.env.TRANSMISSION_USERNAME}"`
        : undefined,
      __TRANSMISSION_PATH__: process.env.TRANSMISSION_PATH
        ? `"${process.env.TRANSMISSION_PATH}"`
        : undefined,
      __TRANSMISSION_PASSWORD__: process.env.TRANSMISSION_PASSWORD
        ? `"${process.env.TRANSMISSION_PASSWORD}"`
        : undefined,
      __TRANSMISSION_SSL__: process.env.TRANSMISSION_SSL === 'true',
      __ENV__: production ? '"production"' : '"development"',
    }),

    // In dev mode, call `npm run start` once
    // the bundle has been generated
    !production && serve(),

    // Watch the `public` directory and refresh the
    // browser on changes when not in production
    !production && livereload('public'),

    production &&
      babel({
        babelHelpers: 'bundled',
        extensions: ['.js', '.ts', '.mjs', '.html', '.svelte'],
        include: ['src/**', 'node_modules/svelte/**'],
      }),

    // If we're building for production (npm run build
    // instead of npm start), minify
    production && terser(),
  ],
  watch: {
    clearScreen: false,
  },
};

export default config;
