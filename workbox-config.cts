import type { GenerateSWOptions } from 'workbox-build';

const config: GenerateSWOptions = {
  globDirectory: 'public/',
  globPatterns: ['**/*.{js,css,html,woff2}'],
  swDest: 'public/sw.js',
};

module.exports = config;
