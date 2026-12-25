import { beforeEach, expect, test, vi } from 'vitest';
import { longPress } from '~helpers/attachments/longPress';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X)';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';

const setDevice = (userAgent: string, maxTouchPoints: number) => {
  vi.stubGlobal('navigator', { userAgent, maxTouchPoints });
};

const attach = () => {
  const element = document.createElement('div');
  const oncontextmenu = vi.fn();
  element.addEventListener('contextmenu', oncontextmenu);
  const detach = longPress(element);
  const touch = (type: string) =>
    element.dispatchEvent(
      Object.assign(new Event(type), {
        touches: [{ clientX: 10, clientY: 20 }],
      })
    );
  return { detach, oncontextmenu, touch };
};

beforeEach(() => setDevice(IPHONE, 5));

test('opens the menu at the finger after a long press', () => {
  const { oncontextmenu, touch } = attach();

  touch('touchstart');
  vi.advanceTimersByTime(699);
  expect(oncontextmenu).not.toHaveBeenCalled();

  vi.advanceTimersByTime(1);
  expect(oncontextmenu).toHaveBeenCalledOnce();
  expect(oncontextmenu.mock.calls[0][0]).toMatchObject({
    clientX: 10,
    clientY: 20,
  });
});

test.each(['touchmove', 'touchend', 'touchcancel'])(
  'does nothing after %s',
  (type) => {
    const { oncontextmenu, touch } = attach();

    touch('touchstart');
    vi.advanceTimersByTime(500);
    touch(type);
    vi.advanceTimersByTime(1000);

    expect(oncontextmenu).not.toHaveBeenCalled();
  }
);

test('does nothing once the element is gone', () => {
  const { detach, oncontextmenu, touch } = attach();

  touch('touchstart');
  if (detach) detach();
  vi.advanceTimersByTime(1000);

  expect(oncontextmenu).not.toHaveBeenCalled();
});

test.each([
  ['an iPad, which looks like a Mac', MAC, 5, 1],
  ['a Mac', MAC, 0, 0],
  ['Android, which opens the menu itself', 'Mozilla/5.0 (Linux)', 5, 0],
])('on %s', (_, userAgent, maxTouchPoints, menus) => {
  setDevice(userAgent, maxTouchPoints);
  const { oncontextmenu, touch } = attach();

  touch('touchstart');
  vi.advanceTimersByTime(1000);

  expect(oncontextmenu).toHaveBeenCalledTimes(menus);
});
