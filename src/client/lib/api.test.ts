import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, api, request } from './api';

const stub = (...answers: (Response | Error)[]) => {
  const f = vi.fn(async () => {
    const next = answers.shift();
    if (next instanceof Response) return next;
    throw next ?? new TypeError('offline');
  });
  vi.stubGlobal('fetch', f);
  return f;
};

afterEach(() => vi.unstubAllGlobals());

describe('request', () => {
  it('retries a network failure, then succeeds', async () => {
    const f = stub(new TypeError('x'), new Response('{"day":3}'));
    await expect(request('/a', {}, [0, 0])).resolves.toEqual({ day: 3 });
    expect(f).toHaveBeenCalledTimes(2);
  });
  it('gives up as a network error', async () => {
    const f = stub();
    await expect(request('/a', {}, [0, 0])).rejects.toMatchObject({ kind: 'network' });
    expect(f).toHaveBeenCalledTimes(3);
  });
  it('does not retry a refusal, and shows its message', async () => {
    const f = stub(new Response('{"status":"error","message":"no"}', { status: 409 }));
    const err = await request('/a', {}, [0]).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ kind: 'http', status: 409, message: 'no' });
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('flags a non-JSON answer', async () => {
    stub(new Response('<html>'));
    await expect(request('/a')).rejects.toMatchObject({ kind: 'data' });
  });
  it('never retries a share', async () => {
    const f = stub();
    await expect(api.share()).rejects.toMatchObject({ kind: 'network' });
    expect(f).toHaveBeenCalledTimes(1);
  });
});
