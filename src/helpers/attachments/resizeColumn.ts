import type { Attachment } from 'svelte/attachments';

const MIN_WIDTH = 40;

// Resizes the column that the handle is in, and the table along with it. The
// width is only passed on at the end, until then only the elements change.
export const resizeColumn =
  (onresize: (width: number) => void): Attachment<HTMLElement> =>
  (handle) => {
    const column = handle.closest('th');
    const table = handle.closest('table');
    if (!column || !table) return;

    let startX = 0;
    let startWidth = 0;
    let startTableWidth = 0;
    let width = 0;

    const setWidth = (newWidth: number) => {
      width = newWidth;
      column.style.width = `${width}px`;
      table.style.width = `${startTableWidth + width - startWidth}px`;
    };

    const handleMove = (event: PointerEvent) => {
      // The column can already be smaller, for example through config.json
      const minWidth = Math.min(MIN_WIDTH, startWidth);
      setWidth(Math.max(minWidth, startWidth + event.pageX - startX));
    };

    const stop = () => {
      handle.removeEventListener('pointermove', handleMove);
      handle.removeEventListener('pointerup', handleUp);
      handle.removeEventListener('pointercancel', handleCancel);
    };

    const handleUp = () => {
      stop();
      if (width !== startWidth) onresize(width);
    };

    const handleCancel = () => {
      stop();
      setWidth(startWidth);
    };

    const handleDown = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;

      startX = event.pageX;
      startWidth = column.getBoundingClientRect().width;
      startTableWidth = table.getBoundingClientRect().width;
      width = startWidth;

      // Sends all events to the handle, also when the pointer is next to it
      handle.setPointerCapture(event.pointerId);
      handle.addEventListener('pointermove', handleMove);
      handle.addEventListener('pointerup', handleUp);
      handle.addEventListener('pointercancel', handleCancel);
    };

    // Otherwise resizing also counts as a click on the column
    const handleClick = (event: MouseEvent) => event.stopPropagation();

    handle.addEventListener('pointerdown', handleDown);
    handle.addEventListener('click', handleClick);

    return () => {
      stop();
      handle.removeEventListener('pointerdown', handleDown);
      handle.removeEventListener('click', handleClick);
    };
  };
