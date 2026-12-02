import type {
  DayResponse,
  LeaderboardResponse,
  LockRequest,
  LockResponse,
  PreviousResponse,
  ShareResponse,
  SplashResponse,
} from '../../shared/types';

/** network: no answer. http: the server refused. data: the answer made no sense. */
export type ApiErrorKind = 'network' | 'http' | 'data';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number;
  constructor(kind: ApiErrorKind, message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}

const RETRY_DELAYS_MS = [400, 1200];
const TIMEOUT_MS = 15_000;

const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

const refusal = (body: unknown, status: number): ApiError => {
  const own =
    typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string'
      ? body.message
      : null;
  return new ApiError('http', own ?? `The server answered with an error (${status}).`, status);
};

const once = async <T>(path: string, init: RequestInit): Promise<T> => {
  let res: Response;
  let text: string;
  try {
    res = await fetch(path, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
    text = await res.text();
  } catch {
    throw new ApiError('network', 'Could not reach the server. Check your connection.');
  }
  const bad = new ApiError('data', 'The server sent something unexpected.');
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw res.ok ? bad : refusal(null, res.status);
  }
  if (!res.ok) throw refusal(body, res.status);
  if (typeof body !== 'object' || body === null) throw bad;
  return body;
};

/** Retries only when no answer came back; a refusal from the server is final. */
export const request = async <T>(
  path: string,
  init: RequestInit = {},
  delays: readonly number[] = RETRY_DELAYS_MS
): Promise<T> => {
  for (let i = 0; ; i++) {
    try {
      return await once<T>(path, init);
    } catch (err) {
      const delay = delays[i];
      if (delay === undefined || !(err instanceof ApiError) || err.kind !== 'network') throw err;
      await wait(delay);
    }
  }
};

const post = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const api = {
  splash: () => request<SplashResponse>('/api/splash'),
  day: () => request<DayResponse>('/api/day'),
  leaderboard: () => request<LeaderboardResponse>('/api/leaderboard'),
  previous: () => request<PreviousResponse>('/api/previous'),
  /** Safe to retry: the server keeps only the first lock of a round. */
  lock: (body: LockRequest) => request<LockResponse>('/api/lock', post(body)),
  /** Never retried: a lost answer could otherwise post the comment twice. */
  share: () => request<ShareResponse>('/api/share', post({}), []),
};

export const messageOf = (err: unknown): string =>
  err instanceof ApiError ? err.message : 'Something went wrong.';
