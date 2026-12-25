import type { Attachment } from 'svelte/attachments';

export const clickOutside =
  (callback: () => void): Attachment =>
  (node) => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (event.target instanceof Node && node.contains(event.target)) return;
      callback();
    };

    document.addEventListener('click', handleClick, true);

    return () => document.removeEventListener('click', handleClick, true);
  };
