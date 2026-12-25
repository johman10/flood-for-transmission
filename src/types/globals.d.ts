/// <reference types="svelte" />

declare const __TRANSMISSION_HOST__: string | undefined;
declare const __TRANSMISSION_PORT__: string | undefined;
declare const __TRANSMISSION_USERNAME__: string | undefined;
declare const __TRANSMISSION_PATH__: string | undefined;
declare const __TRANSMISSION_PASSWORD__: string | undefined;
declare const __TRANSMISSION_SSL__: boolean;
declare const __ENV__: 'production' | 'development';
declare const __VERSION__: string | undefined;

// Handled by rollup-plugin-css-only
declare module '*.css';
