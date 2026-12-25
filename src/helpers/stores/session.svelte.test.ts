import { describe, expect, test } from 'vitest';
import {
  createRpcResponse,
  holdRpcResponse,
  setRpcResult,
} from '~test/requests';
import { loadStores, passTime } from '~test/stores';

const POLL_INTERVAL = 2000;

const SESSION = {
  alt_speed_enabled: false,
  download_dir: '/old',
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

describe('an answer from before a change', () => {
  test('is ignored, and the updates continue', async () => {
    const { session } = await loadStores({ session: SESSION });
    const answer = holdRpcResponse('session_get');
    await passTime(POLL_INTERVAL);
    session.toggleAltSpeeds(true);

    answer(createRpcResponse(SESSION));
    await passTime();
    expect(session.value?.alt_speed_enabled).toBe(true);

    setRpcResult('session_get', { ...SESSION, speed_limit_up: 200 });
    await passTime(POLL_INTERVAL);
    expect(session.value).toEqual({ ...SESSION, speed_limit_up: 200 });
  });
});
