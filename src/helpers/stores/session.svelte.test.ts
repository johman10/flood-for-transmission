import { beforeEach, describe, expect, test, vi } from 'vitest';
import {
  createRpcResponse,
  getRpcRequests,
  holdRpcResponse,
  setRpcResult,
} from '~test/requests';
import { loadStores, passTime } from '~test/stores';
import { setSession } from '~test/transmission';
import type { SessionUnits } from '~types/transmission';

const POLL_INTERVAL = 2000;

const SESSION = {
  alt_speed_enabled: false,
  speed_limit_up: 100,
  speed_limit_up_enabled: false,
};
const failure = () => new Response(null, { status: 500 });

describe('a change that fails', () => {
  test('keeps the settings that were saved in the meantime', async () => {
    const { session } = await loadStores({ session: SESSION });
    const answer = holdRpcResponse('session_set');
    session.updateSpeedLimit('upload', 50);
    await passTime();
    await session.update({ download_dir: '/new' });
    expect(session.speedLimit('upload')).toBe(50);

    answer(failure());
    await passTime();

    expect(session.value).toEqual({ ...SESSION, download_dir: '/new' });
  });
});

test('keeps the same units when only a speed limit changed', async () => {
  const units = { size_bytes: 1000, speed_bytes: 1000 } as SessionUnits;
  const { session } = await loadStores({ session: { ...SESSION, units } });
  const previous = session.value?.units;
  setSession({ ...SESSION, units, speed_limit_up: 200 });

  await passTime(POLL_INTERVAL);

  expect(session.value?.speed_limit_up).toBe(200);
  expect(previous).toEqual(units);
  expect(session.value?.units).toBe(previous);
});

describe('an answer from before a change', () => {
  test('is ignored, and the updates continue', async () => {
    const { session } = await loadStores({ session: SESSION });
    const answer = holdRpcResponse('session_get');
    await passTime(POLL_INTERVAL);
    session.toggleAltSpeeds(true);

    answer(createRpcResponse(SESSION));
    await passTime();
    expect(session.value?.alt_speed_enabled).toBe(true);

    setSession({ ...SESSION, speed_limit_up: 200 });
    await passTime(POLL_INTERVAL);
    expect(session.value).toEqual({ ...SESSION, speed_limit_up: 200 });
  });

  test('is ignored when the change finished in the meantime', async () => {
    const { session } = await loadStores({ session: SESSION });
    const answerChange = holdRpcResponse('session_set');
    session.toggleAltSpeeds(true);
    const answer = holdRpcResponse('session_get');
    await passTime(POLL_INTERVAL);
    answerChange(createRpcResponse());
    await passTime();
    answer(createRpcResponse(SESSION));
    await passTime();

    expect(session.value?.alt_speed_enabled).toBe(true);
  });

  test('does not count as loaded when it is ignored', async () => {
    const answer = holdRpcResponse('session_get');
    const { session } = await loadStores({ session: SESSION });
    await session.update({ speed_limit_up: 50 });
    answer(createRpcResponse(SESSION));
    await passTime();
    expect(session.value).toBeUndefined();

    await passTime(POLL_INTERVAL);
    expect(session.value).toEqual({ ...SESSION, speed_limit_up: 50 });
  });

  test('is ignored after saving', async () => {
    const { session } = await loadStores({ session: SESSION });
    const answer = holdRpcResponse('session_get');
    await passTime(POLL_INTERVAL);
    await session.update({ speed_limit_up: 50 });
    answer(createRpcResponse(SESSION));
    await passTime();

    expect(session.value?.speed_limit_up).toBe(50);
  });
});

describe('loading', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  test('is undefined until loaded, and keeps trying after an error', async () => {
    const answer = holdRpcResponse('session_get');
    const { session } = await loadStores({ session: SESSION });
    expect(session.value).toBeUndefined();
    expect(session.speedLimit('upload')).toBeNull();

    answer(failure());
    await passTime();
    expect(session.value).toBeUndefined();

    await passTime(POLL_INTERVAL);
    expect(session.value).toEqual(SESSION);
  });

  test('keeps the last values after an error', async () => {
    const { session } = await loadStores({ session: SESSION });
    const answer = holdRpcResponse('session_get');
    await passTime(POLL_INTERVAL);
    answer(failure());
    await passTime();

    expect(session.value).toEqual(SESSION);
  });

  test('extra columns do not count as loaded', async () => {
    const answer = holdRpcResponse('session_get');
    const { session } = await loadStores({ session: { version: '4.1.0' } });

    await expect(session.addColumns(['version'])).resolves.toEqual({
      version: '4.1.0',
    });
    expect(session.value).toBeUndefined();

    answer(createRpcResponse(SESSION));
    await passTime();
    expect(session.value).toEqual({ ...SESSION, version: '4.1.0' });
  });
});

describe('the speed limits', () => {
  const LIMITS = {
    alt_speed_down: 1,
    alt_speed_up: 2,
    speed_limit_down: 3,
    speed_limit_up: 4,
  };

  test.each([
    [false, false, false, null, null],
    [false, true, false, 3, null],
    [false, false, true, null, 4],
    [true, true, true, 1, 2],
    [true, false, false, 1, 2],
  ])(
    'with alternative speeds %s, download limit %s and upload limit %s',
    async (altSpeed, down, up, download, upload) => {
      const { session } = await loadStores({
        session: {
          ...LIMITS,
          alt_speed_enabled: altSpeed,
          speed_limit_down_enabled: down,
          speed_limit_up_enabled: up,
        },
      });

      expect(session.speedLimit('download')).toBe(download);
      expect(session.speedLimit('upload')).toBe(upload);
    }
  );

  test.each([
    [
      false,
      'download',
      50,
      { speed_limit_down_enabled: true, speed_limit_down: 50 },
    ],
    [false, 'upload', 50, { speed_limit_up_enabled: true, speed_limit_up: 50 }],
    [false, 'download', null, { speed_limit_down_enabled: false }],
    [false, 'upload', null, { speed_limit_up_enabled: false }],
    [true, 'download', 50, { alt_speed_enabled: true, alt_speed_down: 50 }],
    [true, 'upload', 50, { alt_speed_enabled: true, alt_speed_up: 50 }],
    [true, 'upload', null, { alt_speed_enabled: false }],
  ] as const)(
    'with alternative speeds %s, changes %s to %s',
    async (altSpeed, direction, limit, data) => {
      const loaded = { ...LIMITS, alt_speed_enabled: altSpeed };
      const { session } = await loadStores({ session: loaded });
      const answer = holdRpcResponse('session_set');

      session.updateSpeedLimit(direction, limit);
      await passTime();
      expect(session.value).toEqual({ ...loaded, ...data });
      expect(getRpcRequests().at(-1)?.params).toEqual(data);

      answer(failure());
      await passTime();
      expect(session.value).toEqual(loaded);
    }
  );

  test('turning on the alternative speeds is undone when it fails', async () => {
    const { session } = await loadStores({ session: SESSION });
    const answer = holdRpcResponse('session_set');
    session.toggleAltSpeeds(true);
    expect(session.value?.alt_speed_enabled).toBe(true);

    answer(failure());
    await passTime();
    expect(session.value?.alt_speed_enabled).toBe(false);
  });
});

test('update only shows the new values after it succeeds', async () => {
  const { session } = await loadStores({ session: SESSION });
  const answer = holdRpcResponse('session_set');
  const request = session.update({ download_dir: '/new' });
  answer(failure());

  await expect(request).rejects.toThrow();
  expect(session.value).toEqual(SESSION);
});

test('updateBlocklist shows the new size', async () => {
  const { session } = await loadStores({ session: SESSION });
  setRpcResult('blocklist_update', { blocklist_size: 5 });
  await session.updateBlocklist();

  expect(session.value?.blocklist_size).toBe(5);
});
