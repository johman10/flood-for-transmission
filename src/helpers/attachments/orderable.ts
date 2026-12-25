import type { Attachment } from 'svelte/attachments';

// Moving less than this is a click
const DRAG_THRESHOLD = 4;
// Dragging this close to the edge scrolls
const SCROLL_EDGE = 30;
const SCROLL_SPEED = 6;

type Options = {
  // The part of an item to drag it with on a touch screen. The rest is needed to
  // scroll there, with a mouse the whole item can be dragged.
  handle: string;
  // Has to move the item in the list right away
  onmove: (from: number, to: number) => void;
};

const getScrollParent = (element: Element): Element | null => {
  let parent = element.parentElement;
  while (parent) {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowY)) return parent;
    parent = parent.parentElement;
  }
  return null;
};

// Lets the children of the element be reordered by dragging them
export const orderable =
  ({ handle, onmove }: Options): Attachment<HTMLElement> =>
  (list) => {
    const scrollParent = getScrollParent(list);

    let item: HTMLElement | undefined;
    let pointerId = 0;
    let startIndex = 0;
    let startY = 0;
    let pointerY = 0;
    let dragging = false;
    let frame = 0;

    const getIndex = () =>
      item ? Array.from(list.children).indexOf(item) : -1;

    const moveToPointer = () => {
      const from = getIndex();
      const rows = Array.from(list.children, (child) =>
        child.getBoundingClientRect()
      );
      const below = rows.findIndex(({ bottom }) => pointerY < bottom);
      const to = below === -1 ? rows.length - 1 : below;
      if (from !== -1 && from !== to) onmove(from, to);
    };

    const scrollAtEdge = () => {
      if (scrollParent) {
        const { top, bottom } = scrollParent.getBoundingClientRect();
        const { scrollTop } = scrollParent;
        if (pointerY < top + SCROLL_EDGE) {
          scrollParent.scrollTop -= SCROLL_SPEED;
        } else if (pointerY > bottom - SCROLL_EDGE) {
          scrollParent.scrollTop += SCROLL_SPEED;
        }
        if (scrollParent.scrollTop !== scrollTop) moveToPointer();
      }
      frame = requestAnimationFrame(scrollAtEdge);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      if (item) item.style.opacity = '';
      item = undefined;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
      window.removeEventListener('keydown', handleKeydown, true);
    };

    const cancel = () => {
      const index = getIndex();
      stop();
      if (index !== -1 && index !== startIndex) onmove(index, startIndex);
    };

    const handleMove = (event: PointerEvent) => {
      if (!item || event.pointerId !== pointerId) return;

      pointerY = event.clientY;
      if (!dragging) {
        if (Math.abs(pointerY - startY) < DRAG_THRESHOLD) return;
        dragging = true;
        item.style.opacity = '0.6';
        frame = requestAnimationFrame(scrollAtEdge);
      }
      moveToPointer();
    };

    const handleUp = (event: PointerEvent) => {
      if (event.pointerId === pointerId) stop();
    };

    const handleCancel = (event: PointerEvent) => {
      if (event.pointerId === pointerId) cancel();
    };

    // Before anything else, to not close the modal around the list as well
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !dragging) return;
      event.stopPropagation();
      cancel();
    };

    const handleDown = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;

      const target = event.target as Element;
      dragging = false;
      if (event.pointerType !== 'mouse' && !target.closest(handle)) return;

      stop();
      item = Array.from(list.children).find((child) =>
        child.contains(target)
      ) as HTMLElement | undefined;
      pointerId = event.pointerId;
      startIndex = getIndex();
      startY = event.clientY;

      // On the window, because the pointer can leave the list
      window.addEventListener('pointermove', handleMove);
      window.addEventListener('pointerup', handleUp);
      window.addEventListener('pointercancel', handleCancel);
      window.addEventListener('keydown', handleKeydown, true);
    };

    // Otherwise dragging an item by its checkbox also toggles that. The keyboard
    // triggers a click without a pointer, for which the detail is 0.
    const handleClick = (event: MouseEvent) => {
      if (!dragging || event.detail === 0) return;
      event.preventDefault();
      event.stopPropagation();
    };

    list.addEventListener('pointerdown', handleDown);
    list.addEventListener('click', handleClick, true);

    return () => {
      stop();
      list.removeEventListener('pointerdown', handleDown);
      list.removeEventListener('click', handleClick, true);
    };
  };
