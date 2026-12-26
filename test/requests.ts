import { callMethod, resetTransmission } from '~test/transmission';
import type { Translations } from '~types/translations';
import type { JsonRpcRequest } from '~types/transmission';
import nl from '../src/locales/nl.json';
import nlUrl from '../src/locales/nl.json?url';

const CONFIG_URL = './config.json';
const RPC_URL = '../rpc';
const SESSION_TOKEN_HEADER = 'X-Transmission-Session-Id';

type FakeResponse = () => Response | Promise<Response>;
type RpcRequest = JsonRpcRequest &
  Pick<RequestInit, 'credentials'> & {
    headers: Headers;
  };

type FakeLanguageResponse = (
  translations: Translations
) => ReturnType<FakeResponse>;
type FakeRpcResponse = (request: RpcRequest) => ReturnType<FakeResponse>;

const missingConfig: FakeResponse = () => new Response(null, { status: 404 });

const getInitialState = () => ({
  configResponse: missingConfig,
  dutchRequests: 0,
  dutchResponse: ((translations) =>
    Response.json(translations)) as FakeLanguageResponse,
  rpcUrl: RPC_URL,
  rpcRequests: [] as RpcRequest[],
  rpcResponses: {} as Record<string, FakeRpcResponse>,
  rpcResults: {} as Record<string, unknown>,
  sessionToken: 'token',
  unexpectedRequests: [] as string[],
});

let state = getInitialState();

export function resetRequests(): void {
  state = getInitialState();
  resetTransmission();
}

export function setConfigResponse(response: FakeResponse): void {
  state.configResponse = response;
}

// Gets the real translations, to answer with a part of them for example
export function setDutchResponse(response: FakeLanguageResponse): void {
  state.dutchResponse = response;
}

export const getDutchRequestCount = (): number => state.dutchRequests;

// The address on which Transmission answers
export function setRpcUrl(url: string): void {
  state.rpcUrl = url;
}

// Requests with another token are refused, as if the previous one expired
export function setSessionToken(token: string): void {
  state.sessionToken = token;
}

// Always gives this result, instead of what Transmission has
export function setRpcResult(method: string, result: unknown): void {
  state.rpcResults[method] = result;
}

// For anything but a normal answer. The method is empty when the app asks for a
// session token.
export function setRpcResponse(
  method: string,
  response: FakeRpcResponse
): void {
  state.rpcResponses[method] = response;
}

export const createRpcResponse = (result: unknown = {}): Response =>
  Response.json({ jsonrpc: '2.0', id: 0, result });

// Lets the next request wait until the returned function is called
export function holdRpcResponse(method: string): (response: Response) => void {
  let resolve!: (response: Response) => void;
  const promise = new Promise<Response>((resolvePromise) => {
    resolve = resolvePromise;
  });
  setRpcResponse(method, () => {
    delete state.rpcResponses[method];
    return promise;
  });
  return resolve;
}

export const getRpcRequests = (): RpcRequest[] => state.rpcRequests;

export const getUnexpectedRequests = (): string[] => state.unexpectedRequests;

// Follows the rules of Transmission: a request without the right session token
// is refused, and the answer has the token to use
function answerRpc(init: RequestInit): Response | Promise<Response> {
  const body = JSON.parse(init.body as string) as JsonRpcRequest;
  const headers = new Headers(init.headers);
  const request = { ...body, headers, credentials: init.credentials };
  state.rpcRequests.push(request);

  const response = state.rpcResponses[body.method];
  if (response) return response(request);

  if (headers.get(SESSION_TOKEN_HEADER) !== state.sessionToken) {
    return new Response(null, {
      status: 409,
      statusText: 'Conflict',
      headers: { [SESSION_TOKEN_HEADER]: state.sessionToken },
    });
  }
  return Response.json({
    jsonrpc: '2.0',
    id: body.id,
    result:
      state.rpcResults[body.method] ?? callMethod(body.method, body.params),
  });
}

const waitForAbort = (signal: AbortSignal): Promise<never> =>
  new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason as Error));
  });

// Replaces `fetch` in every test, so that nothing reaches the network
export async function fakeFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const url = input instanceof Request ? input.url : String(input);

  if (url === CONFIG_URL) return state.configResponse();
  if (url === nlUrl) {
    state.dutchRequests += 1;
    return state.dutchResponse(nl);
  }
  if (url === state.rpcUrl) {
    const { signal } = init;
    if (!signal) return answerRpc(init);

    signal.throwIfAborted();
    return Promise.race([answerRpc(init), waitForAbort(signal)]);
  }

  // The app catches failed requests, so the setup checks this list too
  state.unexpectedRequests.push(url);
  throw new Error(`Unexpected request to ${url}`);
}
