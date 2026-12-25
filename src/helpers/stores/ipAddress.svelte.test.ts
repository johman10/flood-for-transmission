import { beforeEach, expect, test, vi } from 'vitest';

const request = vi.fn<(url: string) => Promise<Response>>();

const load = async () =>
  (await import('~helpers/stores/ipAddress.svelte')).ipAddress;

const getRequestedIps = () =>
  request.mock.calls.map(([url]) => new URL(url).searchParams.get('ip'));

beforeEach(() => {
  request.mockReset();
  request.mockResolvedValue(Response.json([]));
  vi.stubGlobal('fetch', request);
});

test('requests every IP address once', async () => {
  const ipAddress = await load();
  await ipAddress.add([]);
  await Promise.all([
    ipAddress.add(['1.1.1.1', '2.2.2.2', '1.1.1.1']),
    ipAddress.add(['2.2.2.2', '::1']),
  ]);
  await ipAddress.add(['1.1.1.1']);

  expect(getRequestedIps()).toEqual(['1.1.1.1,2.2.2.2', '::1']);
});

test('keeps the countries that are known', async () => {
  const ipAddress = await load();
  request.mockResolvedValueOnce(
    Response.json([
      { ip: '1.1.1.1', country: 'NL', name: 'Netherlands' },
      { ip: '2.2.2.2', country: 'FI' },
      { ip: '3.3.3.3' },
    ])
  );
  await ipAddress.add(['1.1.1.1', '2.2.2.2', '3.3.3.3']);
  await ipAddress.add(['4.4.4.4']);

  expect(ipAddress.list).toEqual({
    '1.1.1.1': { country_code: 'NL', country_name: 'Netherlands' },
    '2.2.2.2': { country_code: 'FI', country_name: 'FI' },
  });

  ipAddress.forgetUnknown();
  await ipAddress.add(['1.1.1.1', '3.3.3.3', '4.4.4.4']);
  expect(getRequestedIps().at(-1)).toBe('3.3.3.3,4.4.4.4');
});

test.each([
  ['the connection fails', () => Promise.reject(new TypeError('Failed'))],
  [
    'the server fails',
    () => Promise.resolve(Response.json([], { status: 500 })),
  ],
])('only tries again after forgetUnknown when %s', async (_, response) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const ipAddress = await load();
  request.mockImplementationOnce(response);

  await ipAddress.add(['1.1.1.1']);
  await ipAddress.add(['1.1.1.1']);
  expect(ipAddress.list).toEqual({});
  expect(console.error).toHaveBeenCalledOnce();
  expect(request).toHaveBeenCalledOnce();

  ipAddress.forgetUnknown();
  await ipAddress.add(['1.1.1.1']);
  expect(request).toHaveBeenCalledTimes(2);
});
