import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DayResponse, LeaderboardResponse, LockResponse } from '../../shared/types';
import { chartsForDay, dayOf, LAUNCH } from '../core/day';
import { fallbackBank } from '../core/fallbackBank';
import { beats, keys, lockRound, nextStreak, TTL } from '../core/store';

const fake = await vi.hoisted(async () => {
  const { FakeRedis } = await import('../core/fakeRedis');
  return {
    redis: new FakeRedis(),
    context: {
      subredditName: 'test',
      userId: 't2_a' as string | undefined,
      username: 'alice' as string | undefined,
      postId: 't3_p5' as string | undefined,
      postData: { day: 5 } as { day: number } | undefined,
    },
    posts: [] as { title: string; postData: unknown }[],
    comments: [] as { id: string; text: string; runAs: string }[],
    flags: { postFails: false, commentFails: false, sticky: true, gone: false, lookupFails: false },
  };
});

vi.mock('../core/bank', async () => ({ bank: (await import('../core/fallbackBank')).fallbackBank }));
vi.mock('@devvit/web/server', () => ({
  redis: fake.redis,
  context: fake.context,
  reddit: {
    getCurrentUsername: async () => fake.context.username,
    getPostById: async () => {
      if (fake.flags.lookupFails) throw new Error('reddit down');
      return { removed: fake.flags.gone, removedByCategory: fake.flags.gone ? 'moderator' : undefined };
    },
    submitCustomPost: async (o: { title: string; postData: unknown }) => {
      if (fake.flags.postFails) throw new Error('reddit down');
      fake.posts.push(o);
      return { id: `t3_new${fake.posts.length}` };
    },
    submitComment: async (o: { id: string; text: string; runAs: string }) => {
      if (fake.flags.commentFails) throw new Error('reddit down');
      fake.comments.push(o);
      const comment = { id: `t1_c${fake.comments.length}`, stickied: false, distinguish: async () => {} };
      comment.distinguish = async () => {
        comment.stickied = fake.flags.sticky;
      };
      return comment;
    },
  },
}));

const { api } = await import('./api');
const { scheduler } = await import('./scheduler');
const { menu } = await import('./menu');
const { triggers } = await import('./triggers');

const charts = chartsForDay(fallbackBank, 5);
const truth = (round: string): number[] => {
  const c = charts.find((x) => x.chart.kind === round);
  return c ? c.hidden.map((i) => c.chart.values[i] ?? 0) : [];
};
const post = (path: string, body: unknown = {}) =>
  api.request(path, { method: 'POST', body: JSON.stringify(body) });
const lock = (round: string, answer = truth(round)) => post('/lock', { round, answer });
const lockBody = async (round: string, answer?: number[]): Promise<LockResponse> =>
  (await lock(round, answer)).json();
const getDay = async (): Promise<DayResponse> => (await api.request('/day')).json();
const playAll = async (answer?: (round: string) => number[]) => {
  let last: LockResponse | undefined;
  for (const r of ['line', 'bar', 'pie']) last = await lockBody(r, answer?.(r));
  return last;
};
const as = (userId: string | undefined, username: string | undefined) => {
  fake.context.userId = userId;
  fake.context.username = username;
};
const onPost = (day: number, postId: string) => {
  fake.context.postData = { day };
  fake.context.postId = postId;
};
const setLatest = (day: number, postId: string) =>
  fake.redis.set(keys.latest, `${day}:${postId}`, { expiration: new Date(Date.now() + 1e6) });
const expectTtls = () => {
  expect(fake.redis.allKeys().length).toBeGreaterThan(0);
  for (const key of fake.redis.allKeys()) {
    const ttl = fake.redis.ttl(key);
    expect(ttl, key).not.toBeNull();
    expect(ttl ?? 0, key).toBeGreaterThan(0);
    expect(ttl ?? 0, key).toBeLessThanOrEqual(TTL);
  }
};

beforeEach(() => {
  vi.useRealTimers();
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  fake.redis.clear();
  fake.posts.length = 0;
  fake.comments.length = 0;
  Object.assign(fake.flags, { postFails: false, commentFails: false, sticky: true, gone: false, lookupFails: false });
  as('t2_a', 'alice');
  onPost(5, 't3_p5');
});

describe('playing', () => {
  it('sends truth only for locked rounds', async () => {
    const before = await getDay();
    expect(before.rounds).toEqual([]);
    const text = JSON.stringify(before);
    for (const r of ['line', 'bar', 'pie']) {
      for (const v of truth(r)) expect(text).not.toContain(`${v}`);
    }
    await lock('line');
    const after = await getDay();
    expect(after.rounds.map((r) => r.round)).toEqual(['line']);
    expect(after.rounds[0]?.truth).toEqual(truth('line'));
    for (const r of ['bar', 'pie']) {
      for (const v of truth(r)) expect(JSON.stringify(after)).not.toContain(`${v}`);
    }
  });

  it('scores the real answer 100 and returns a summary', async () => {
    const last = await playAll();
    expect(last?.summary).toEqual({ total: 100, beats: null, players: 1, streak: 0 });
    const result: DayResponse = await (await api.request('/result')).json();
    expect(result.summary?.total).toBe(100);
    expect(result.players).toBe(1);
  });

  it('refuses a second lock, also when two arrive together', async () => {
    const both = await Promise.all([lock('line'), lock('line')]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await lock('line')).status).toBe(409);
    expect(await fake.redis.hGet(keys.agg(5, 'line'), 'n')).toBe('1');
  });

  it('counts the final round once when two arrive together', async () => {
    await setLatest(5, 't3_p5');
    await lock('line');
    await lock('bar');
    const both = await Promise.all([lock('pie'), lock('pie')]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await fake.redis.hGetAll(keys.hist(5))).toEqual({ '100': '1' });
    expect(await fake.redis.get(keys.streak('t2_a'))).toBe('5:1');
  });

  it('retries when a watched key changes', async () => {
    const watch = fake.redis.watch.bind(fake.redis);
    const spy = vi.spyOn(fake.redis, 'watch').mockImplementationOnce(async (...names) => {
      const tx = await watch(...names);
      await fake.redis.set(keys.streak('t2_a'), '3:1', { expiration: new Date(Date.now() + 1e6) });
      return tx;
    });
    expect((await lock('line')).status).toBe(200);
    expect(spy).toHaveBeenCalledTimes(2);
    spy.mockRestore();
  });

  it('refuses rounds out of order and unfinished results', async () => {
    expect((await lock('bar')).status).toBe(409);
    await lock('line');
    expect((await lock('pie')).status).toBe(409);
    expect((await api.request('/result')).status).toBe(409);
  });

  it('refuses malformed requests', async () => {
    expect((await lock('line', [1])).status).toBe(400);
    expect((await post('/lock', { round: 'x', answer: [] })).status).toBe(400);
    expect((await post('/lock', null)).status).toBe(400);
    expect((await api.request('/lock', { method: 'POST', body: '{' })).status).toBe(400);
    expect(fake.redis.allKeys()).toEqual([]);
  });

  it('lets logged-out users play and stores nothing', async () => {
    as(undefined, undefined);
    const body = await lockBody('bar');
    expect(body.result.score).toBe(30);
    expect(body.summary).toBeNull();
    expect((await getDay()).loggedIn).toBe(false);
    expect((await post('/share')).status).toBe(200);
    expect(fake.redis.allKeys()).toEqual([]);
  });

  it('falls back to today without post data', async () => {
    fake.context.postData = undefined;
    expect((await getDay()).day).toBe(dayOf(Date.now()));
  });
});

describe('crowd, percentile and leaderboard', () => {
  it('stays null below 10 players and appears at 10', async () => {
    for (let i = 1; i <= 10; i++) {
      as(`t2_${i}`, `user${i}`);
      const body = await lockBody('line', truth('line').map(() => i * 10));
      if (i < 10) expect(body.result.crowd).toBeNull();
      else {
        expect(body.result.crowd?.players).toBe(10);
        body.result.crowd?.mean.forEach((m) => expect(m).toBeCloseTo(55, 2));
      }
    }
  });

  it('computes the share of other players beaten', () => {
    const hist = new Map([
      [20, 4],
      [50, 3],
      [90, 3],
    ]);
    expect(beats(hist, 20)).toBe(0);
    expect(beats(hist, 50)).toBe(44);
    expect(beats(hist, 90)).toBe(77);
    expect(beats(new Map([[50, 9]]), 50)).toBeNull();
    expect(beats(new Map([[50, 9], [90, 1]]), 90)).toBe(100);
  });

  it('ranks players, sharing a rank on ties', async () => {
    await playAll();
    as('t2_b', 'bob');
    await playAll();
    as('t2_c', 'carol');
    await playAll((r) => truth(r).map(() => 10));
    const lb: LeaderboardResponse = await (await api.request('/leaderboard')).json();
    expect(lb.rows.map((r) => r.rank)).toEqual([1, 1, 3]);
    expect(lb.me).toMatchObject({ rank: 3, username: 'carol' });
  });

  it('finds my rank outside the top 50', async () => {
    for (let i = 0; i < 51; i++) {
      await fake.redis.zAdd(keys.lb(5), { member: `u${i}`, score: 90 });
      await fake.redis.hIncrBy(keys.hist(5), '90', 1);
    }
    await fake.redis.zAdd(keys.lb(5), { member: 'alice', score: 12 });
    const lb: LeaderboardResponse = await (await api.request('/leaderboard')).json();
    expect(lb.rows).toHaveLength(50);
    expect(lb.me).toEqual({ rank: 52, username: 'alice', score: 12 });
  });
});

describe('previous days', () => {
  it('lists earlier posts newest first, with only finished scores', async () => {
    await fake.redis.set(keys.posted(4), 't3_p4');
    await fake.redis.set(keys.posted(2), 't3_p2');
    await fake.redis.set(keys.posted(3), 'claim:x');
    onPost(4, 't3_p4');
    for (const r of chartsForDay(fallbackBank, 4)) {
      await lock(r.chart.kind, r.hidden.map((i) => r.chart.values[i] ?? 0));
    }
    onPost(5, 't3_p5');
    expect(await (await api.request('/previous')).json()).toEqual({
      days: [
        { day: 4, url: 'https://www.reddit.com/r/test/comments/p4', score: 100 },
        { day: 2, url: 'https://www.reddit.com/r/test/comments/p2', score: null },
      ],
    });
  });
});

describe('streak', () => {
  it('follows post days, once per day', () => {
    expect(nextStreak(null, 5)).toEqual({ day: 5, count: 1 });
    expect(nextStreak({ day: 5, count: 1 }, 6)).toEqual({ day: 6, count: 2 });
    expect(nextStreak({ day: 6, count: 2 }, 6)).toEqual({ day: 6, count: 2 });
    expect(nextStreak({ day: 6, count: 2 }, 8)).toEqual({ day: 8, count: 1 });
    expect(nextStreak({ day: 8, count: 4 }, 7)).toEqual({ day: 8, count: 4 });
  });

  it('counts only a finished, current post', async () => {
    await setLatest(5, 't3_p5');
    await lock('line');
    await lock('bar');
    expect((await getDay()).streak).toBe(0);
    expect((await lockBody('pie')).summary?.streak).toBe(1);

    onPost(4, 't3_p4');
    for (const r of chartsForDay(fallbackBank, 4)) {
      await lock(r.chart.kind, r.hidden.map((i) => r.chart.values[i] ?? 0));
    }
    expect(await fake.redis.get(keys.streak('t2_a'))).toBe('5:1');
  });

  it('ignores another post of the same day', async () => {
    await setLatest(5, 't3_other');
    expect((await playAll())?.summary?.streak).toBe(0);
  });

  it('shows zero after a missed day', async () => {
    await fake.redis.set(keys.streak('t2_a'), '5:3');
    await setLatest(6, 't3_p6');
    expect((await getDay()).streak).toBe(3);
    await setLatest(7, 't3_p7');
    expect((await getDay()).streak).toBe(0);
  });
});

describe('daily post', () => {
  const run = () => scheduler.request('/daily-post', { method: 'POST' });

  it('posts once per day across scheduler, menu and install', async () => {
    const day = dayOf(Date.now());
    expect((await run()).status).toBe(200);
    expect((await run()).status).toBe(200);
    const nav = await (await menu.request('/post-today', { method: 'POST' })).json();
    expect(nav.navigateTo).toContain('t3_new1');
    await triggers.request('/on-app-install', { method: 'POST' });
    expect(fake.posts).toHaveLength(1);
    expect(fake.posts[0]).toMatchObject({
      title: `drawta Day ${day}: three charts to finish`,
      postData: { day },
    });
    expect(fake.comments).toHaveLength(1);
    expectTtls();
  });

  it('lets the menu replace a removed post, but never the scheduler', async () => {
    const press = async () => (await menu.request('/post-today', { method: 'POST' })).json();
    await run();
    fake.flags.gone = true;
    await run();
    expect(fake.posts).toHaveLength(1);
    fake.flags.lookupFails = true;
    expect((await press()).navigateTo).toContain('t3_new1');
    fake.flags.lookupFails = false;
    expect((await press()).navigateTo).toContain('t3_new2');
    fake.flags.gone = false;
    expect((await press()).navigateTo).toContain('t3_new2');
    expect(fake.posts).toHaveLength(2);
    expectTtls();
  });

  it('posts once when two runs overlap', async () => {
    const both = await Promise.all([run(), run()]);
    expect(both.map((r) => r.status)).toEqual([200, 200]);
    expect(fake.posts).toHaveLength(1);
  });

  it('returns 200 on failure and can be retried', async () => {
    fake.flags.postFails = true;
    expect((await run()).status).toBe(200);
    expect(fake.redis.allKeys()).toEqual([]);
    fake.flags.postFails = false;
    await run();
    expect(fake.posts).toHaveLength(1);
  });

  it('keeps the post when the comment fails', async () => {
    fake.flags.commentFails = true;
    expect((await run()).status).toBe(200);
    expect(await fake.redis.get(keys.latest)).toContain('t3_new1');
  });

  it("reports yesterday's average and hardest chart, or neither without data", async () => {
    await playAll((r) => (r === 'bar' ? truth(r).map(() => 0) : truth(r)));
    vi.useFakeTimers({ now: LAUNCH + 6 * 86_400_000 + 1000, toFake: ['Date'] });
    await run();
    expect(fake.comments[0]?.text).toContain("Yesterday's average score: 70/100.");
    expect(fake.comments[0]?.text).toContain(`Hardest chart: ${charts[1]?.chart.title}`);
    vi.setSystemTime(LAUNCH + 9 * 86_400_000);
    await run();
    expect(fake.comments[1]?.text).not.toContain('Yesterday');
  });
});

describe('share', () => {
  const ready = async () => {
    await scheduler.request('/daily-post', { method: 'POST' });
    fake.context.postId = 't3_new1';
    fake.comments.length = 0;
  };
  const share = async () => (await post('/share')).json();

  it('replies to the sticky as the user, once, and never on lock', async () => {
    await ready();
    expect(await share()).toEqual({ ok: false });
    await playAll();
    expect(fake.comments).toHaveLength(0);
    expect((await getDay()).shared).toBe(false);
    expect(await share()).toEqual({ ok: true });
    expect((await getDay()).shared).toBe(true);
    expect(await share()).toEqual({ ok: true });
    expect(fake.comments).toHaveLength(1);
    expect(fake.comments[0]).toMatchObject({ id: 't1_c1', runAs: 'USER' });
    expect(fake.comments[0]?.text).toContain('100/100');
    expectTtls();
  });

  it('is refused when the comment could not be stickied', async () => {
    fake.flags.sticky = false;
    await ready();
    await playAll();
    expect(await share()).toEqual({ ok: false });
    expect(fake.comments).toHaveLength(0);
  });

  it('can be retried after a failure', async () => {
    await ready();
    await playAll();
    fake.flags.commentFails = true;
    expect(await share()).toEqual({ ok: false });
    fake.flags.commentFails = false;
    expect(await share()).toEqual({ ok: true });
  });
});

describe('expiry', () => {
  it('gives every key a TTL of 30 days or less', async () => {
    await setLatest(5, 't3_p5');
    await playAll();
    expectTtls();
    expect(fake.redis.allKeys().sort()).toEqual(
      [
        keys.play(5, 't2_a'),
        keys.agg(5, 'line'),
        keys.agg(5, 'bar'),
        keys.agg(5, 'pie'),
        keys.hist(5),
        keys.lb(5),
        keys.streak('t2_a'),
        keys.latest,
      ].sort()
    );
  });

  it('does not extend stored plays', async () => {
    await lock('line');
    await fake.redis.expire(keys.play(5, 't2_a'), 100);
    await lock('bar');
    expect(fake.redis.ttl(keys.play(5, 't2_a'))).toBeLessThanOrEqual(100);
  });

  it('reports busy when the transaction never goes through', async () => {
    const spy = vi.spyOn(fake.redis, 'watch').mockImplementation(async () => {
      const tx = await new (await import('../core/fakeRedis')).FakeRedis().watch();
      return { ...tx, exec: async () => [] };
    });
    const outcome = await lockRound({
      day: 5,
      userId: 't2_a',
      username: 'alice',
      round: 'line',
      locked: { answer: [1], score: 1 },
      countsForStreak: false,
    });
    expect(outcome).toBe('busy');
    spy.mockRestore();
  });
});
