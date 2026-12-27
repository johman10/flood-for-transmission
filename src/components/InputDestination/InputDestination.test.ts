import { beforeEach, expect, test, vi } from 'vitest';
import { renderComponent } from '~test/component';
import {
  createRpcResponse,
  getRpcRequests,
  holdRpcResponse,
  setConfigResponse,
  setRpcResponse,
} from '~test/requests';
import { loadStores, passTime } from '~test/stores';
import { setFreeSpaces } from '~test/transmission';

// Failed requests are logged
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

const GB = 1024 ** 3;
const FILMS = { path: '/films', size_bytes: 120 * GB, total_size: 2048 * GB };
const MUSIC = { path: '/music', size_bytes: 0, total_size: 500 * GB };
const FILMS_TEXT = '120GB of 2TB available';
const MUSIC_TEXT = '0B of 500GB available';

const renderDestination = async (value: string | null) => {
  setFreeSpaces([FILMS, MUSIC]);
  await loadStores();
  const result = await renderComponent(
    () => import('~components/InputDestination'),
    {
      label: 'Destination',
      value,
    }
  );
  await passTime();
  const changePath = async (path: string, time = 500) => {
    result.props.value = path;
    await passTime(time);
  };
  const input = result.getByLabelText<HTMLInputElement>('Destination');
  const getFreeSpace = () => result.queryByText(/available/)?.textContent;
  return { ...result, changePath, getFreeSpace, input };
};

const getRequestedPaths = () =>
  getRpcRequests()
    .filter(({ method }) => method === 'free_space')
    .map(({ params }) => params?.path);

test('shows the free space right away and describes the field', async () => {
  const { getByText, input } = await renderDestination('/films');

  expect(getByText(FILMS_TEXT).id).toBe(input.getAttribute('aria-describedby'));
});

test('waits for a break in the typing', async () => {
  const { getFreeSpace, input, user } = await renderDestination('/films');
  await user.clear(input);
  await user.type(input, '/music');

  await passTime(499);
  expect(getRequestedPaths()).toEqual(['/films']);
  await passTime(1);

  expect(getRequestedPaths()).toEqual(['/films', '/music']);
  expect(getFreeSpace()).toBe(MUSIC_TEXT);
});

test.each(['films', ''])('sends no request for "%s"', async (path) => {
  const { changePath, getFreeSpace, input } = await renderDestination('/films');

  await changePath(path, 1000);

  expect(getFreeSpace()).toBe(undefined);
  expect(input.hasAttribute('aria-describedby')).toBe(false);
  expect(getRequestedPaths()).toEqual(['/films']);
});

test('ignores a late answer for an earlier path', async () => {
  const { changePath, getFreeSpace } = await renderDestination(null);
  const answer = holdRpcResponse('free_space');
  await changePath('/films', 0);

  await changePath('/music');
  answer(createRpcResponse(FILMS));
  await passTime();

  expect(getFreeSpace()).toBe(MUSIC_TEXT);
});

test('shows a recent path again without a request', async () => {
  const { changePath, getFreeSpace } = await renderDestination('/films');
  await changePath('/music');

  await changePath('/films', 0);
  expect(getFreeSpace()).toBe(FILMS_TEXT);

  await passTime(500);
  expect(getRequestedPaths()).toEqual(['/films', '/music']);
});

test('requests a path again after a minute, without showing the old free space', async () => {
  const { changePath, getFreeSpace } = await renderDestination('/films');
  await changePath('/music', 60_000);
  setFreeSpaces([{ ...FILMS, size_bytes: 0 }]);

  await changePath('/films', 0);
  expect(getFreeSpace()).toBe(undefined);

  await passTime(500);
  expect(getFreeSpace()).toBe('0B of 2TB available');
});

test("a folder that doesn't exist yet is valid, without free space", async () => {
  const { changePath, getFreeSpace, input } = await renderDestination('/films');

  await changePath('/films/new');

  expect(getFreeSpace()).toBe(undefined);
  expect(input.checkValidity()).toBe(true);
});

test('tries a path again after a failed request', async () => {
  const { changePath, getFreeSpace } = await renderDestination(null);
  setRpcResponse('free_space', () => new Response(null, { status: 500 }));
  await changePath('/films');
  expect(getFreeSpace()).toBe(undefined);

  setRpcResponse('free_space', () => createRpcResponse(FILMS));
  await changePath('');
  await changePath('/films');
  expect(getFreeSpace()).toBe(FILMS_TEXT);
});

test.each([
  ['config.json', { SHOW_FREE_SPACE: false }, null],
  ['the settings', { SHOW_FREE_SPACE: true }, 'false'],
])('shows and requests nothing when %s says so', async (_, config, stored) => {
  setConfigResponse(() => Response.json(config));
  if (stored) window.localStorage.setItem('showFreeSpace', stored);
  const { changePath, getFreeSpace } = await renderDestination('/films');
  await changePath('/music');

  expect(getFreeSpace()).toBe(undefined);
  expect(getRequestedPaths()).toEqual([]);
});
