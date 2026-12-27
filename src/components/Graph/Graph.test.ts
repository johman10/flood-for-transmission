import { expect, test } from 'vitest';
import { renderComponent } from '~test/component';
import { setConfigResponse, setRpcResult } from '~test/requests';
import { loadStores, passTime } from '~test/stores';

const POLL_INTERVAL = 10_000;

const STATS = {
  cumulative_stats: { downloaded_bytes: 5 * 1024, uploaded_bytes: 4 * 1024 },
  current_stats: { downloaded_bytes: 3 * 1024, uploaded_bytes: 2 * 1024 },
};

const renderGraph = () =>
  renderComponent(() => import('~components/Graph'), {});

test('switches both totals and remembers the choice', async () => {
  setRpcResult('session_stats', STATS);
  await loadStores();
  const { getByRole, getByText, queryByText, user } = await renderGraph();
  expect(getByText('All time')).toBeDefined();
  getByRole('button', { name: 'Uploaded in total: 4 kB' });

  await user.click(getByRole('button', { name: 'Downloaded in total: 5 kB' }));
  await passTime();
  expect(getByText('Current session')).toBeDefined();
  expect(queryByText('All time')).toBeNull();
  getByRole('button', { name: 'Downloaded in the current session: 3 kB' });
  expect(window.localStorage.getItem('transferTotals')).toBe(
    '"current-session"'
  );

  await user.click(
    getByRole('button', { name: 'Uploaded in the current session: 2 kB' })
  );
  await passTime();
  expect(getByText('All time')).toBeDefined();
  expect(queryByText('Current session')).toBeNull();
});

test('updates the total of the current session', async () => {
  setConfigResponse(() =>
    Response.json({ TRANSFER_TOTALS: 'current-session' })
  );
  setRpcResult('session_stats', STATS);
  await loadStores();
  const { getByRole } = await renderGraph();
  getByRole('button', { name: 'Downloaded in the current session: 3 kB' });

  // Transmission restarted
  setRpcResult('session_stats', {
    ...STATS,
    current_stats: { downloaded_bytes: 0, uploaded_bytes: 0 },
  });
  await passTime(POLL_INTERVAL);
  getByRole('button', { name: 'Downloaded in the current session: 0 B' });
});

test('shows zero without statistics', async () => {
  await loadStores();
  const { getByRole, user } = await renderGraph();

  await user.click(getByRole('button', { name: /^Downloaded in total: 0/ }));
  getByRole('button', { name: /^Downloaded in the current session: 0/ });
});
