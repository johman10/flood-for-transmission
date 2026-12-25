import type { Attachment } from 'svelte/attachments';

const LONG_PRESS_DURATION = 700;

// iPads identify as a Mac, but Macs don't have a touch screen
const isIos = (): boolean =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);

// iOS doesn't trigger the contextmenu event, so do that after a long press
export const longPress: Attachment = (node) => {
  if (!isIos()) return;

  let timer: ReturnType<typeof setTimeout> | undefined;

  const clearTimer = () => clearTimeout(timer);

  const startTimer = (event: Event) => {
    const { target, touches } = event as TouchEvent;
    const { clientX, clientY } = touches[0];

    clearTimer();
    timer = setTimeout(() => {
      target?.dispatchEvent(
        new MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX,
          clientY,
        })
      );
    }, LONG_PRESS_DURATION);
  };

  node.addEventListener('touchstart', startTimer);
  node.addEventListener('touchmove', clearTimer);
  node.addEventListener('touchend', clearTimer);
  node.addEventListener('touchcancel', clearTimer);

  return () => {
    clearTimer();
    node.removeEventListener('touchstart', startTimer);
    node.removeEventListener('touchmove', clearTimer);
    node.removeEventListener('touchend', clearTimer);
    node.removeEventListener('touchcancel', clearTimer);
  };
};
