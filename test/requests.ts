import type { JsonRpcRequest } from '~types/transmission';

const CONFIG_URL = './config.json';
const RPC_URL = '../rpc';

type ConfigResponse = () => Response | Promise<Response>;

const missingConfig: ConfigResponse = () => new Response(null, { status: 404 });

// What Transmission answers when it has no torrents
const EMPTY_RESULTS: Record<string, unknown> = {
  torrent_get: { torrents: [], removed: [] },
};

let configResponse = missingConfig;
let rpcResults = EMPTY_RESULTS;
let unexpectedRequests: string[] = [];

export function resetRequests(): void {
  configResponse = missingConfig;
  rpcResults = EMPTY_RESULTS;
  unexpectedRequests = [];
}

export function setConfigResponse(response: ConfigResponse): void {
  configResponse = response;
}

export function setRpcResult(method: string, result: unknown): void {
  rpcResults = { ...rpcResults, [method]: result };
}

export const getUnexpectedRequests = (): string[] => unexpectedRequests;

// Replaces `fetch` in every test, so that nothing reaches the network
export async function fakeFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const url = input instanceof Request ? input.url : String(input);

  if (url === CONFIG_URL) return configResponse();
  if (url === RPC_URL) {
    const { id, method } = JSON.parse(String(init?.body)) as JsonRpcRequest;
    return Response.json({
      jsonrpc: '2.0',
      id,
      result: rpcResults[method] ?? {},
    });
  }

  // The app catches failed requests, so the setup checks this list too
  unexpectedRequests.push(url);
  throw new Error(`Unexpected request to ${url}`);
}
