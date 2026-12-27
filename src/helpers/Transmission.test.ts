import { describe, expect, test, vi } from 'vitest';
import {
  getRpcRequests,
  resetRequests,
  setRpcResponse,
  setRpcResult,
  setRpcUrl,
  setSessionToken,
} from '~test/requests';

const TOKEN_HEADER = 'X-Transmission-Session-Id';

// Every `new Transmission()` is the same instance, until it's imported again
const createTransmission = async () => {
  const { default: Transmission } = await import('~helpers/Transmission');
  return new Transmission();
};

const getMethods = () => getRpcRequests().map(({ method }) => method);

const refuse = () =>
  new Response(null, { status: 409, statusText: 'Conflict' });

describe('a request', () => {
  test('has the method, the parameters and a new id', async () => {
    const transmission = await createTransmission();
    await transmission.getSession(['version']);
    await transmission.getSessionStats();

    const [, first, second] = getRpcRequests();
    expect(first).toMatchObject({
      jsonrpc: '2.0',
      method: 'session_get',
      params: { fields: ['version'] },
    });
    expect(first.headers.get('Content-Type')).toBe('application/json');
    expect(second.method).toBe('session_stats');
    expect(second.id).not.toBe(first.id);
  });

  test.each([
    ['false', 'http://localhost:9091/rpc'],
    ['true', 'https://localhost:9091/rpc'],
  ])('goes to the configured host, with SSL %s', async (ssl, url) => {
    vi.stubEnv('TRANSMISSION_HOST', 'localhost');
    vi.stubEnv('TRANSMISSION_PORT', '9091');
    vi.stubEnv('TRANSMISSION_PATH', '/rpc');
    vi.stubEnv('TRANSMISSION_SSL', ssl);
    setRpcUrl(url);

    await (await createTransmission()).getSessionStats();

    expect(getMethods()).toEqual(['', 'session_stats']);
  });

  test.each([
    ['user', 'password', `Basic ${btoa('user:password')}`, undefined],
    ['user', '', `Basic ${btoa('user')}`, undefined],
    ['', 'password', null, 'include'],
    ['', '', null, 'include'],
  ])(
    'logs in with username "%s" and password "%s"',
    async (username, password, authorization, credentials) => {
      vi.stubEnv('TRANSMISSION_USERNAME', username);
      vi.stubEnv('TRANSMISSION_PASSWORD', password);

      await (await createTransmission()).getSessionStats();

      expect(getRpcRequests()).toHaveLength(2);
      getRpcRequests().forEach((request) => {
        expect(request.headers.get('Authorization')).toBe(authorization);
        expect(request.credentials).toBe(credentials);
      });
    }
  );
});

describe('the session token', () => {
  test('is requested once for calls at the same time, and then reused', async () => {
    const transmission = await createTransmission();
    await Promise.all([
      transmission.getSessionStats(),
      transmission.getPortTest(),
    ]);
    await transmission.getSessionStats();

    expect(getMethods()).toEqual([
      '',
      'session_stats',
      'port_test',
      'session_stats',
    ]);
  });

  test('is replaced when it expired, and the request is sent again', async () => {
    const transmission = await createTransmission();
    await transmission.getSessionStats();
    setSessionToken('new');
    setRpcResult('port_test', { port_is_open: true });

    await expect(transmission.getPortTest()).resolves.toBe(true);

    const tokens = getRpcRequests().map(({ method, headers }) => [
      method,
      headers.get(TOKEN_HEADER),
    ]);
    expect(tokens).toEqual([
      ['', null],
      ['session_stats', 'token'],
      ['port_test', 'token'],
      ['port_test', 'new'],
    ]);
  });

  test('is replaced only once per call', async () => {
    const transmission = await createTransmission();
    setRpcResponse('session_stats', refuse);

    await expect(transmission.getSessionStats()).rejects.toThrow('Conflict');
    expect(getMethods()).toEqual(['', 'session_stats', 'session_stats']);
  });

  test('is requested again after that failed', async () => {
    const transmission = await createTransmission();
    setRpcResponse('', () => Promise.reject(new TypeError('No connection')));
    const calls = [transmission.getSessionStats(), transmission.getPortTest()];

    await expect(Promise.allSettled(calls)).resolves.toMatchObject([
      { status: 'rejected', reason: { message: 'No connection' } },
      { status: 'rejected', reason: { message: 'No connection' } },
    ]);
    expect(getMethods()).toEqual(['']);

    resetRequests();
    await transmission.getSessionStats();
    expect(getMethods()).toEqual(['', 'session_stats']);
  });
});

describe('a failed request', () => {
  test.each([
    [
      'the connection fails',
      () => Promise.reject(new TypeError('No connection')),
      'No connection',
    ],
    [
      'the login is refused',
      () => new Response(null, { status: 401, statusText: 'Unauthorized' }),
      'Unauthorized',
    ],
    [
      'Transmission answers with an error',
      () =>
        Response.json({
          jsonrpc: '2.0',
          id: 1,
          error: { code: -32601, message: 'Method not found' },
        }),
      'Method not found',
    ],
    ['the answer is not JSON', () => new Response('<html>'), 'not valid JSON'],
  ])('is an error when %s', async (_, response, error) => {
    const transmission = await createTransmission();
    setRpcResponse('session_stats', response);

    await expect(transmission.getSessionStats()).rejects.toThrow(error);
  });

  test('is an UnsupportedVersionError when Transmission is too old', async () => {
    const transmission = await createTransmission();
    const { UnsupportedVersionError } = await import('~helpers/Transmission');
    setRpcResponse('session_stats', () =>
      Response.json({ arguments: {}, result: 'method name not recognized' })
    );

    await expect(transmission.getSessionStats()).rejects.toThrow(
      UnsupportedVersionError
    );
  });
});

describe('a cancelled request', () => {
  test('is an AbortError while waiting for the answer', async () => {
    const transmission = await createTransmission();
    const controller = new AbortController();
    setRpcResponse('torrent_get', () => new Promise(() => {}));

    const request = transmission.getTorrents([1], ['id'], controller.signal);
    await vi.waitFor(() => expect(getMethods()).toContain('torrent_get'));
    controller.abort();

    await expect(request).rejects.toHaveProperty('name', 'AbortError');
  });

  test('is not sent when there was no session token yet', async () => {
    const transmission = await createTransmission();
    const controller = new AbortController();

    const request = transmission.getTorrents([1], ['id'], controller.signal);
    controller.abort();

    await expect(request).rejects.toHaveProperty('name', 'AbortError');
    expect(getMethods()).toEqual(['']);
  });
});

describe('invalid input', () => {
  type Transmission = Awaited<ReturnType<typeof createTransmission>>;

  test.each<[string, (transmission: Transmission) => Promise<unknown>]>([
    [
      'adding an empty URL',
      (transmission) => transmission.addTorrent({ filename: '' }),
    ],
    [
      'adding an empty file',
      (transmission) => transmission.addTorrent({ metainfo: '' }),
    ],
    [
      'removing nothing',
      (transmission) =>
        transmission.removeTorrents({ ids: [], delete_local_data: true }),
    ],
    ['an empty path', (transmission) => transmission.getFreeSpace('')],
  ])('fails without a request: %s', async (_, call) => {
    const transmission = await createTransmission();

    await expect(async () => call(transmission)).rejects.toThrow('required');
    expect(getRpcRequests()).toEqual([]);
  });
});

describe('getFreeSpace', () => {
  test.each([
    [{ size_bytes: -1, total_size: -1 }],
    [{ size_bytes: 0, total_size: 0 }],
    [{ size_bytes: -1, total_size: 100 }],
    [{ size_bytes: 1 }],
    [{ total_size: 100 }],
    [{}],
  ])('fails without usable sizes: %j', async (result) => {
    setRpcResult('free_space', result);
    const transmission = await createTransmission();

    await expect(transmission.getFreeSpace('/a')).rejects.toThrow('no sizes');
  });

  test('gives the sizes of a full disk', async () => {
    const result = { path: '/a', size_bytes: 0, total_size: 100 };
    setRpcResult('free_space', result);
    const transmission = await createTransmission();

    await expect(transmission.getFreeSpace('/a')).resolves.toEqual(result);
  });
});

describe('getTorrents', () => {
  const result = { torrents: [{ id: 1 }], removed: [2] };

  test('includes the removed torrents for recently active ones', async () => {
    setRpcResult('torrent_get', result);
    const transmission = await createTransmission();

    await expect(
      transmission.getTorrents('recently_active', ['id'])
    ).resolves.toEqual(result);
  });

  test.each([[[1]], [undefined]])(
    'gives only the torrents for ids %j',
    async (ids) => {
      setRpcResult('torrent_get', result);
      const transmission = await createTransmission();

      await expect(transmission.getTorrents(ids, ['id'])).resolves.toEqual(
        result.torrents
      );
    }
  );
});

test('updateBlocklist gives the new size', async () => {
  setRpcResult('blocklist_update', { blocklist_size: 5 });
  const transmission = await createTransmission();

  await expect(transmission.updateBlocklist()).resolves.toBe(5);
});
