import type { Attachment } from 'svelte/attachments';

const MIN_WIDTH = 40;

// Resizes the column that the handle is in, in the header and in every row. The
// width is only passed on at the end, until then only the table changes.
export const resizeColumn =
  (onresize: (width: number) => void): Attachment<HTMLElement> =>
  (handle) => {
    const column = handle.closest('th');
    const table = handle.closest('table');
    if (!column || !table) return;

    let startX = 0;
    let startWidth = 0;
    let startWidths: string[] = [];
    let width = 0;

    const setWidth = (newWidth: number) => {
      width = newWidth;
      const widths = [...startWidths];
      widths[column.cellIndex] = `${width}px`;
      table.style.setProperty('--column-widths', widths.join(' '));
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
      startWidths = table.style.getPropertyValue('--column-widths').split(' ');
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
