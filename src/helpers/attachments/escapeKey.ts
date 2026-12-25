import type { Attachment } from 'svelte/attachments';

// Handles the key before anything else, so that whatever is behind the element,
// for example a modal, doesn't close along with it.
export const escapeKey =
  (callback: () => void): Attachment =>
  () => {
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      callback();
    };

    window.addEventListener('keydown', handleKeydown, true);

    return () => window.removeEventListener('keydown', handleKeydown, true);
  };
