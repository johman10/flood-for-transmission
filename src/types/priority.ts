import type { Priority } from '~types/transmission';

// Only for the UI, which offers both as a single choice. Transmission keeps
// whether a file is wanted separate from its priority.
export type FilePriority = Priority | 'unwanted';
