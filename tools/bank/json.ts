/** Small guards for reading untyped JSON without casts. */
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

export const at = (x: unknown, ...path: (string | number)[]): unknown =>
  path.reduce<unknown>((v, k) => {
    if (typeof k === 'number') return Array.isArray(v) ? v[k] : undefined;
    return isObj(v) ? v[k] : undefined;
  }, x);
export const list = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
export const str = (x: unknown): string => (typeof x === 'string' ? x : '');
/** A number, or NaN when it is missing. Never turns a missing value into zero. */
export const num = (x: unknown): number =>
  typeof x === 'number' ? x : typeof x === 'string' && x.trim() !== '' ? Number(x) : NaN;
