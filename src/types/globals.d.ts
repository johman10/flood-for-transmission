/// <reference types="svelte" />
/// <reference types="vite/client" />

interface ViteTypeOptions {
  // Makes a typo in the name of a variable an error
  strictImportMetaEnv: unknown;
}

interface ImportMetaEnv {
  readonly TRANSMISSION_HOST?: string;
  readonly TRANSMISSION_PORT?: string;
  readonly TRANSMISSION_USERNAME?: string;
  readonly TRANSMISSION_PATH?: string;
  readonly TRANSMISSION_PASSWORD?: string;
  readonly TRANSMISSION_SSL?: string;
  // Only set by the release workflow, for example v2.0.0
  readonly VERSION?: string;
}
