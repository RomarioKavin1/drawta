/** Cached, one-at-a-time fetches. Nothing personal is ever sent: generic User-Agent, plain GETs. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CACHE = join(dirname(fileURLToPath(import.meta.url)), 'cache');
const USER_AGENT = 'drawta-bank/1.0';
const MAX_TRIES = 5;

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
let lastRequest = 0;

/** Returns the body from cache, or fetches and caches it. Null means a cached "not found". */
export const cachedText = async (name: string, url: string, gapMs = 1100): Promise<string | null> => {
  const file = join(CACHE, name);
  if (existsSync(file)) {
    const body = readFileSync(file, 'utf8');
    return body === '' ? null : body;
  }
  mkdirSync(dirname(file), { recursive: true });
  for (let i = 0; i < MAX_TRIES; i++) {
    const wait = lastRequest + gapMs - Date.now();
    if (wait > 0) await sleep(wait);
    lastRequest = Date.now();
    try {
      const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(90_000) });
      if (res.ok) {
        const body = await res.text();
        writeFileSync(file, body);
        return body;
      }
      if (res.status === 404) {
        writeFileSync(file, '');
        return null;
      }
      if (res.status !== 429 && res.status < 500) throw new Error(`HTTP ${res.status} for ${url}`);
      const retryAfter = Number(res.headers.get('retry-after'));
      const delay = Math.max(Number.isFinite(retryAfter) ? retryAfter * 1000 : 0, 10_000 * 2 ** i);
      console.warn(`HTTP ${res.status} from ${new URL(url).host}; waiting ${Math.round(delay / 1000)}s`);
      await sleep(delay);
    } catch (e) {
      if (e instanceof Error && e.message.startsWith('HTTP ')) throw e;
      console.warn(`${String(e)} for ${url}; retrying`);
      await sleep(5000 * 2 ** i);
    }
  }
  throw new Error(`Gave up on ${url}`);
};

/** World Bank JSON sometimes holds raw control characters inside strings. */
export const parseJson = (body: string): unknown => JSON.parse(body.replace(/[\u0000-\u001f]+/g, ' '));
