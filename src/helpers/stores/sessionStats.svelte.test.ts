import { expect, test, vi } from 'vitest';
import { holdRpcResponse, setRpcResult } from '~test/requests';
import { loadStores, passTime } from '~test/stores';

const POLL_INTERVAL = 10_000;

test('keeps the last values after an error, and then continues', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  setRpcResult('session_stats', { download_speed: 1 });
  const { sessionStats } = await loadStores();
  expect(sessionStats.value).toEqual({ download_speed: 1 });

  const answer = holdRpcResponse('session_stats');
  setRpcResult('session_stats', { download_speed: 2 });
  await passTime(POLL_INTERVAL);
  answer(new Response(null, { status: 500 }));
  await passTime();
  expect(sessionStats.value).toEqual({ download_speed: 1 });

  await passTime(POLL_INTERVAL);
  expect(sessionStats.value).toEqual({ download_speed: 2 });
});
