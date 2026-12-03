/** Test helper: an in-memory stand-in for the parts of Devvit's redis the server uses. */
type SetOptions = { nx?: boolean; expiration?: Date };

export class FakeRedis {
  strings = new Map<string, string>();
  hashes = new Map<string, Map<string, string>>();
  zsets = new Map<string, Map<string, number>>();
  /** Absolute expiry in ms. */
  expiries = new Map<string, number>();
  private versions = new Map<string, number>();

  clear() {
    for (const m of [this.strings, this.hashes, this.zsets, this.expiries, this.versions]) m.clear();
  }
  allKeys(): string[] {
    return [...this.strings.keys(), ...this.hashes.keys(), ...this.zsets.keys()];
  }
  /** Seconds left, or null without a TTL. */
  ttl(key: string): number | null {
    const at = this.expiries.get(key);
    return at === undefined ? null : Math.round((at - Date.now()) / 1000);
  }
  version(key: string): number {
    return this.versions.get(key) ?? 0;
  }
  private touch(key: string) {
    this.versions.set(key, this.version(key) + 1);
  }
  private hash(key: string): Map<string, string> {
    const h = this.hashes.get(key) ?? new Map<string, string>();
    this.hashes.set(key, h);
    return h;
  }

  async get(key: string) {
    return this.strings.get(key);
  }
  async set(key: string, value: string, options: SetOptions = {}) {
    if (options.nx && this.strings.has(key)) return '';
    this.strings.set(key, value);
    this.expiries.delete(key);
    if (options.expiration) this.expiries.set(key, options.expiration.getTime());
    this.touch(key);
    return 'OK';
  }
  async del(...names: string[]) {
    for (const key of names) {
      for (const m of [this.strings, this.hashes, this.zsets, this.expiries]) m.delete(key);
      this.touch(key);
    }
  }
  async expire(key: string, seconds: number) {
    if (this.allKeys().includes(key)) this.expiries.set(key, Date.now() + seconds * 1000);
  }
  async expireTime(key: string) {
    return this.ttl(key) ?? 0;
  }
  async hGet(key: string, field: string) {
    return this.hashes.get(key)?.get(field);
  }
  async hGetAll(key: string): Promise<Record<string, string>> {
    return Object.fromEntries(this.hashes.get(key) ?? []);
  }
  async hSetNX(key: string, field: string, value: string) {
    const h = this.hash(key);
    if (h.has(field)) return 0;
    h.set(field, value);
    this.touch(key);
    return 1;
  }
  async hSet(key: string, fieldValues: Record<string, string>) {
    const h = this.hash(key);
    for (const [f, v] of Object.entries(fieldValues)) h.set(f, v);
    this.touch(key);
    return Object.keys(fieldValues).length;
  }
  async hMGet(key: string, fields: string[]) {
    return fields.map((f) => this.hashes.get(key)?.get(f) ?? null);
  }
  async hDel(key: string, fields: string[]) {
    for (const f of fields) this.hashes.get(key)?.delete(f);
    this.touch(key);
    return fields.length;
  }
  async hIncrBy(key: string, field: string, by: number) {
    if (!Number.isInteger(by)) throw new Error('hIncrBy needs a whole number');
    const h = this.hash(key);
    const next = Number(h.get(field) ?? 0) + by;
    h.set(field, String(next));
    this.touch(key);
    return next;
  }
  async zAdd(key: string, ...members: { member: string; score: number }[]) {
    const z = this.zsets.get(key) ?? new Map<string, number>();
    this.zsets.set(key, z);
    for (const { member, score } of members) z.set(member, score);
    this.touch(key);
    return members.length;
  }
  async zScore(key: string, member: string) {
    return this.zsets.get(key)?.get(member);
  }
  /** Highest score first, which is all the server asks for. */
  async zRange(key: string, start: number, stop: number) {
    return [...(this.zsets.get(key) ?? [])]
      .map(([member, score]) => ({ member, score }))
      .sort((a, b) => b.score - a.score || (a.member < b.member ? 1 : -1))
      .slice(start, stop + 1);
  }

  /** A transaction that queues commands and throws at exec when a watched key changed. */
  async watch(...names: string[]) {
    const seen = names.map((key) => [key, this.version(key)] as const);
    const queue: (() => Promise<unknown>)[] = [];
    const add = async (run: () => Promise<unknown>) => void queue.push(run);
    return {
      multi: async () => undefined,
      unwatch: async () => undefined,
      discard: async () => undefined,
      exec: async () => {
        if (seen.some(([key, v]) => this.version(key) !== v)) throw new Error('tx aborted');
        const out: unknown[] = [];
        for (const run of queue) out.push(await run());
        return out;
      },
      set: (key: string, value: string, options?: SetOptions) =>
        add(() => this.set(key, value, options)),
      expire: (key: string, seconds: number) => add(() => this.expire(key, seconds)),
      hSetNX: (key: string, field: string, value: string) =>
        add(() => this.hSetNX(key, field, value)),
      hIncrBy: (key: string, field: string, by: number) => add(() => this.hIncrBy(key, field, by)),
      hSet: (key: string, fieldValues: Record<string, string>) => add(() => this.hSet(key, fieldValues)),
      zAdd: (key: string, ...m: { member: string; score: number }[]) =>
        add(() => this.zAdd(key, ...m)),
    };
  }
}
