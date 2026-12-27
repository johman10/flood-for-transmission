import { beforeEach, expect, test, vi } from 'vitest';
import { renderComponent } from '~test/component';
import {
  getRpcRequests,
  holdRpcResponse,
  setConfigResponse,
} from '~test/requests';
import { loadStores, passTime } from '~test/stores';
import { setFreeSpaces } from '~test/transmission';

// Failed requests are logged
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

const GB = 1000 ** 3;

const renderDiskUsage = async () => {
  setConfigResponse(() =>
    Response.json({ COMMON_PATH: ['/films', '/full', '/missing'] })
  );
  setFreeSpaces([
    { path: '/films', size_bytes: 500 * GB, total_size: 2000 * GB },
    { path: '/full', size_bytes: 0, total_size: 100 * GB },
  ]);
  await loadStores({
    session: {
      units: {
        memory_bytes: 1024,
        memory_units: [],
        size_bytes: 1000,
        size_units: [],
        speed_bytes: 1000,
        speed_units: [],
      },
    },
  });
  const result = await renderComponent(
    () => import('~components/DiskUsage'),
    {}
  );
  await passTime();
  const getRow = (path: string) => result.getByText(path).closest('li');
  return { ...result, getRow };
};

test('shows the usage, and the free space on hover', async () => {
  const { getRow } = await renderDiskUsage();

  expect(getRow('/films')?.textContent).toContain('75%');
  expect(getRow('/films')?.title).toBe('500GB of 2TB available');
  expect(getRow('/full')?.textContent).toContain('100%');
  expect(getRow('/full')?.title).toBe('0B of 100GB available');
});

test('a path without sizes shows an error, without free space', async () => {
  const { getRow } = await renderDiskUsage();

  expect(getRow('/missing')?.textContent).toContain('Error');
  expect(getRow('/missing')?.hasAttribute('title')).toBe(false);
  expect(console.error).toHaveBeenCalledOnce();
});

test('updates every minute, and an error goes away', async () => {
  const { getRow } = await renderDiskUsage();
  setFreeSpaces([
    { path: '/films', size_bytes: 0, total_size: 2000 * GB },
    { path: '/missing', size_bytes: 0, total_size: 100 * GB },
  ]);

  await passTime(59_000);
  expect(getRow('/films')?.title).toBe('500GB of 2TB available');
  await passTime(1000);

  expect(getRow('/films')?.title).toBe('0B of 2TB available');
  expect(getRow('/full')?.textContent).toContain('Error');
  expect(getRow('/missing')?.title).toBe('0B of 100GB available');
});

test('shows what was loaded for a path elsewhere', async () => {
  const { getRow } = await renderDiskUsage();
  const { freeSpaces } = await import('~helpers/stores');
  setFreeSpaces([{ path: '/films', size_bytes: 0, total_size: 2000 * GB }]);

  void freeSpaces.load('/films');
  await passTime();

  expect(getRow('/films')?.title).toBe('0B of 2TB available');
});

test('shows a path right away, without an error until the answer', async () => {
  const answer = holdRpcResponse('free_space');
  const { getRow } = await renderDiskUsage();

  // The first path, the others are answered
  expect(getRow('/films')?.textContent?.trim()).toBe('/films');
  expect(getRow('/films')?.hasAttribute('title')).toBe(false);
  expect(getRow('/full')?.textContent).toContain('100%');

  answer(new Response(null, { status: 500 }));
  await passTime();
  expect(getRow('/films')?.textContent).toContain('Error');
});

test('keeps the last usage while an update takes long', async () => {
  const { getRow } = await renderDiskUsage();

  holdRpcResponse('free_space');
  await passTime(90_000);

  expect(getRow('/films')?.textContent).toContain('75%');
});

test('follows the common paths and the option', async () => {
  const { getRow, queryByText } = await renderDiskUsage();
  const { diskUsage, paths } = await import('~helpers/stores');
  const countRequests = () =>
    getRpcRequests().filter(({ method }) => method === 'free_space').length;

  paths.set(['/new']);
  setFreeSpaces([{ path: '/new', size_bytes: 0, total_size: 100 * GB }]);
  await passTime();
  expect(getRow('/new')?.title).toBe('0B of 100GB available');
  expect(queryByText('/films')).toBe(null);

  const before = countRequests();
  await passTime(60_000);
  expect(countRequests()).toBe(before + 1);

  diskUsage.set(false);
  await passTime(120_000);
  expect(queryByText('/new')).toBe(null);
  expect(countRequests()).toBe(before + 1);
});
