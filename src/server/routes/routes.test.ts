import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DayResponse, LeaderboardResponse, LockResponse, SplashResponse } from '../../shared/types';
import { chartsForDay, dayOf, LAUNCH, RUN, titleForDay } from '../core/day';
import { fallbackBank } from '../core/fallbackBank';
import { flairText } from '../core/social';
import { addToRecent, beats, keys, lockRound, nextStreak, parseRecent, summarizeRecent, TTL } from '../core/store';

const fake = await vi.hoisted(async () => {
  const { FakeRedis } = await import('../core/fakeRedis');
  return {
    redis: new FakeRedis(),
    context: {
      subredditName: 'test',
      userId: 't2_a' as string | undefined,
      username: 'alice' as string | undefined,
      postId: 't3_p5' as string | undefined,
      postData: { day: 5, run: 2 } as { day: number; run?: number } | undefined,
    },
    posts: [] as { title: string; postData: unknown }[],
    comments: [] as { id: string; text: string; runAs: string }[],
    flags: {
      postFails: false,
      commentFails: false,
      sticky: true,
      gone: false,
      lookupFails: false,
    },
    /** User flair by username, as Reddit would return it. */
    flair: new Map<string, { flairText?: string; flairCssClass?: string }>(),
    flairSets: [] as {
      subredditName: string;
      username: string;
      text?: string;
    }[],
    social: { flairFails: false, avatarFails: false, avatarLookups: 0 },
  };
});

vi.mock('../core/bank', async () => ({
  bank: (await import('../core/fallbackBank')).fallbackBank,
}));
vi.mock('@devvit/web/server', () => ({
  redis: fake.redis,
  context: fake.context,
  reddit: {
    getCurrentUsername: async () => fake.context.username,
    getPostById: async () => {
      if (fake.flags.lookupFails) throw new Error('reddit down');
      return {
        removed: fake.flags.gone,
        removedByCategory: fake.flags.gone ? 'moderator' : undefined,
      };
    },
    submitCustomPost: async (o: { title: string; postData: unknown }) => {
      if (fake.flags.postFails) throw new Error('reddit down');
      fake.posts.push(o);
      return { id: `t3_new${fake.posts.length}` };
    },
    getUserByUsername: async (username: string) => ({
      getUserFlairBySubreddit: async () => {
        if (fake.social.flairFails) throw new Error('reddit down');
        return fake.flair.get(username);
      },
    }),
    setUserFlair: async (o: { subredditName: string; username: string; text?: string }) => {
      fake.flairSets.push(o);
      fake.flair.set(o.username, { flairText: o.text });
    },
    getSnoovatarUrl: async (username: string) => {
      fake.social.avatarLookups++;
      if (fake.social.avatarFails) throw new Error('reddit down');
      return username.startsWith('noav') ? undefined : `https://i.redd.it/snoo/${username}.png`;
    },
    submitComment: async (o: { id: string; text: string; runAs: string }) => {
      if (fake.flags.commentFails) throw new Error('reddit down');
      fake.comments.push(o);
      const comment = {
        id: `t1_c${fake.comments.length}`,
        stickied: false,
        distinguish: async () => {},
      };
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
const post = (path: string, body: unknown = {}) => api.request(path, { method: 'POST', body: JSON.stringify(body) });
const lock = (round: string, answer = truth(round)) => post('/lock', { round, answer });
const lockBody = async (round: string, answer?: number[]): Promise<LockResponse> => (await lock(round, answer)).json();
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
  fake.context.postData = { day, run: RUN };
  fake.context.postId = postId;
};
const setLatest = (day: number, postId: string) =>
  fake.redis.set(keys.latest, `${day}:${postId}`, {
    expiration: new Date(Date.now() + 1e6),
  });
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
  fake.flair.clear();
  fake.flairSets.length = 0;
  Object.assign(fake.social, {
    flairFails: false,
    avatarFails: false,
    avatarLookups: 0,
  });
  Object.assign(fake.flags, {
    postFails: false,
    commentFails: false,
    sticky: true,
    gone: false,
    lookupFails: false,
  });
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
    expect(last?.summary).toEqual({
      total: 100,
      beats: null,
      players: 1,
      streak: 0,
    });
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
      await fake.redis.set(keys.streak('t2_a'), '3:1', {
        expiration: new Date(Date.now() + 1e6),
      });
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

  it('asks logged-out users to log in and never sends them answers', async () => {
    as(undefined, undefined);
    const res = await lock('bar');
    expect(res.status).toBe(409);
    expect(JSON.stringify(await res.json())).not.toContain('truth');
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
      const body = await lockBody(
        'line',
        truth('line').map(() => i * 10)
      );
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
    expect(
      beats(
        new Map([
          [50, 9],
          [90, 1],
        ]),
        90
      )
    ).toBe(100);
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

  it("shows each player's streak in the league table", async () => {
    await setLatest(5, 't3_p5');
    await playAll();
    const lb: LeaderboardResponse = await (await api.request('/leaderboard')).json();
    expect(lb.rows[0]).toMatchObject({ username: 'alice', streak: 1 });
  });

  it('finds my rank outside the top 50', async () => {
    for (let i = 0; i < 51; i++) {
      await fake.redis.zAdd(keys.lb(5), { member: `u${i}`, score: 90 });
      await fake.redis.hIncrBy(keys.hist(5), '90', 1);
    }
    await fake.redis.zAdd(keys.lb(5), { member: 'alice', score: 12 });
    const lb: LeaderboardResponse = await (await api.request('/leaderboard')).json();
    expect(lb.rows).toHaveLength(50);
    expect(lb.me).toEqual({
      rank: 52,
      username: 'alice',
      score: 12,
      streak: 0,
      avatarUrl: null,
    });
  });
});

describe('previous days', () => {
  it('lists earlier posts newest first, with only finished scores', async () => {
    await fake.redis.set(keys.posted(4), 't3_p4');
    await fake.redis.set(keys.posted(2), 't3_p2');
    await fake.redis.set(keys.posted(3), 'claim:x');
    onPost(4, 't3_p4');
    for (const r of chartsForDay(fallbackBank, 4)) {
      await lock(
        r.chart.kind,
        r.hidden.map((i) => r.chart.values[i] ?? 0)
      );
    }
    onPost(5, 't3_p5');
    expect(await (await api.request('/previous')).json()).toEqual({
      days: [
        {
          day: 4,
          url: 'https://www.reddit.com/r/test/comments/p4',
          score: 100,
        },
        {
          day: 2,
          url: 'https://www.reddit.com/r/test/comments/p2',
          score: null,
        },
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
      await lock(
        r.chart.kind,
        r.hidden.map((i) => r.chart.values[i] ?? 0)
      );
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
      title: titleForDay(fallbackBank, day),
      postData: { day, run: RUN },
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
    // The claim is kept until it expires, in case Reddit made the post before failing.
    expect(fake.redis.allKeys()).toEqual([keys.posted(dayOf(Date.now()))]);
    fake.flags.postFails = false;
    await run();
    expect(fake.posts).toHaveLength(0);
    await fake.redis.del(keys.posted(dayOf(Date.now())));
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
        keys.lbStreak(5),
        keys.streak('t2_a'),
        keys.stats('t2_a'),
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

describe('splash', () => {
  it("names today's charts by kind and title, and nothing hidden", async () => {
    const splash: SplashResponse = await (await api.request('/splash')).json();
    expect(splash.charts).toEqual(charts.map(({ chart }) => ({ kind: chart.kind, title: chart.title })));
    const text = JSON.stringify(splash.charts);
    for (const r of ['line', 'bar', 'pie']) {
      for (const v of truth(r)) expect(text).not.toContain(`${v}`);
    }
  });
});

describe('streak flair', () => {
  const finishDay = async (day: number) => {
    onPost(day, `t3_p${day}`);
    await setLatest(day, `t3_p${day}`);
    for (const r of chartsForDay(fallbackBank, day)) {
      await lock(
        r.chart.kind,
        r.hidden.map((i) => r.chart.values[i] ?? 0)
      );
    }
  };

  it('sets the streak as flair when a current day is finished', async () => {
    await finishDay(5);
    expect(fake.flairSets).toEqual([
      {
        subredditName: 'test',
        username: 'alice',
        text: 'drawta streak: 1 day',
      },
    ]);
    await finishDay(6);
    expect(fake.flairSets.at(-1)?.text).toBe('drawta streak: 2 days');
    expect(fake.flairSets).toHaveLength(2);
  });

  it('is short plain text', () => {
    expect(flairText(1)).toBe('drawta streak: 1 day');
    expect(flairText(12345).length).toBeLessThanOrEqual(64);
    expect(flairText(30)).toMatch(/^[ -~]+$/);
  });

  it("never overwrites the player's own flair", async () => {
    fake.flair.set('alice', { flairText: 'Data nerd' });
    await finishDay(5);
    fake.flair.set('alice', { flairText: '', flairCssClass: 'mod-pick' });
    await finishDay(6);
    expect(fake.flairSets).toEqual([]);
  });

  it('skips old posts, other posts of the day and logged-out players', async () => {
    await setLatest(6, 't3_p6');
    await playAll();
    await setLatest(5, 't3_other');
    as('t2_b', 'bob');
    await playAll();
    as(undefined, undefined);
    await setLatest(5, 't3_p5');
    await playAll();
    expect(fake.flairSets).toEqual([]);
  });

  it('never fails the lock', async () => {
    fake.social.flairFails = true;
    await setLatest(5, 't3_p5');
    const last = await playAll();
    expect(last?.summary).toMatchObject({ total: 100, streak: 1 });
    expect(fake.flairSets).toEqual([]);
  });
});

describe('snoovatars', () => {
  const board = async (): Promise<LeaderboardResponse> => (await api.request('/leaderboard')).json();

  it('looks up the top 10 only, caches them a day and marks missing ones null', async () => {
    for (let i = 0; i < 12; i++) {
      await fake.redis.zAdd(keys.lb(5), { member: `u${i}`, score: 90 - i });
    }
    await fake.redis.zAdd(keys.lb(5), { member: 'noav', score: 95 });
    as('t2_n', 'noav');
    const lb = await board();
    expect(lb.rows).toHaveLength(13);
    expect(lb.rows[0]).toMatchObject({ username: 'noav', avatarUrl: null });
    expect(lb.rows[1]?.avatarUrl).toBe('https://i.redd.it/snoo/u0.png');
    expect(lb.rows.slice(10).every((r) => r.avatarUrl === null)).toBe(true);
    expect(lb.me).toMatchObject({ username: 'noav', avatarUrl: null });
    expect(fake.social.avatarLookups).toBe(10);
    await board();
    expect(fake.social.avatarLookups).toBe(10);
    const ttl = fake.redis.ttl(keys.avatar('u0')) ?? 0;
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(86_400);
  });

  it('gives my row the avatar when I am in the top 10', async () => {
    await playAll();
    expect((await board()).me?.avatarUrl).toBe('https://i.redd.it/snoo/alice.png');
  });

  it('returns null without caching when the lookup fails', async () => {
    fake.social.avatarFails = true;
    await playAll();
    const lb = await board();
    expect(lb.rows[0]?.avatarUrl).toBeNull();
    expect(await fake.redis.get(keys.avatar('alice'))).toBeUndefined();
  });
});

describe('recent stats', () => {
  it('is null when logged out and empty before a finished day', async () => {
    as(undefined, undefined);
    expect((await getDay()).recent).toBeNull();
    as('t2_a', 'alice');
    await lock('line');
    expect((await getDay()).recent).toEqual({
      days: 0,
      best: null,
      average: null,
      bestStreak: 0,
    });
  });

  it('closes a day once a later day is posted: answers only, no playing', async () => {
    await setLatest(4, 't3_p4');
    onPost(4, 't3_p4');
    await lock('line');
    await setLatest(5, 't3_p5');
    expect((await lock('bar')).status).toBe(409);
    const day = await getDay();
    expect(day.closed).toBe(true);
    for (const { chart, hidden } of chartsForDay(fallbackBank, 4)) {
      expect(day.answers?.[chart.kind]).toEqual(hidden.map((i) => chart.values[i]));
    }
    expect(day.rounds.map((r) => r.round)).toEqual(['line']);
    const splash: SplashResponse = await (await api.request('/splash')).json();
    expect(splash.closed).toBe(true);
  });

  it('keeps today open and sends no answers', async () => {
    await setLatest(5, 't3_p5');
    const day = await getDay();
    expect(day.closed).toBe(false);
    expect(day.answers).toBeUndefined();
  });

  it('retires posts from before the day count restarted', async () => {
    fake.context.postData = { day: 1 };
    expect((await api.request('/day')).status).toBe(409);
    expect((await lock('line')).status).toBe(409);
    expect((await post('/share')).status).toBe(409);
    expect((await api.request('/leaderboard')).status).toBe(409);
    expect((await api.request('/previous')).status).toBe(409);
    const splash: SplashResponse = await (await api.request('/splash')).json();
    expect(splash.retired).toBe(true);
    expect(splash.charts).toEqual([]);
  });

  it('keeps streaks going when a daily post never went up', async () => {
    const finish = async (day: number) => {
      let last: LockResponse | undefined;
      for (const r of chartsForDay(fallbackBank, day))
        last = await lockBody(
          r.chart.kind,
          r.hidden.map(() => 1)
        );
      return last;
    };
    await setLatest(4, 't3_p4');
    onPost(4, 't3_p4');
    await finish(4);
    // Day 5's post failed; day 6 is posted next.
    await fake.redis.set(keys.prevPosted(6), '4', {
      expiration: new Date(Date.now() + 1e6),
    });
    await setLatest(6, 't3_p6');
    onPost(6, 't3_p6');
    expect((await getDay()).streak).toBe(1);
    const last = await finish(6);
    expect(last?.summary?.streak).toBe(2);
  });

  it('counts finished days, best and average total and the best streak', async () => {
    await setLatest(4, 't3_p4');
    onPost(4, 't3_p4');
    for (const r of chartsForDay(fallbackBank, 4)) {
      expect(
        (
          await lock(
            r.chart.kind,
            r.hidden.map(() => 1)
          )
        ).status
      ).toBe(200);
    }
    const day4 = (await getDay()).summary?.total ?? 0;
    await setLatest(5, 't3_p5');
    onPost(5, 't3_p5');
    await playAll();
    const { recent } = await getDay();
    expect(recent).toMatchObject({ days: 2, best: 100, bestStreak: 2 });
    expect(recent?.average).toBe(Math.round((100 + day4) / 2));
    const ttl = fake.redis.ttl(keys.stats('t2_a')) ?? 0;
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(TTL);
    expect((await fake.redis.get(keys.stats('t2_a'))) ?? '').not.toContain('answer');
  });

  it('keeps only the last 30 days and counts a day once', () => {
    let r = parseRecent(undefined);
    r = addToRecent(r, 1, 50, 4, 10);
    r = addToRecent(r, 9, 80, 2, 10);
    r = addToRecent(r, 9, 70, 0, 10);
    expect(summarizeRecent(r, 10)).toEqual({
      days: 2,
      best: 70,
      average: 60,
      bestStreak: 4,
    });
    expect(summarizeRecent(r, 31)).toEqual({
      days: 1,
      best: 70,
      average: 70,
      bestStreak: 4,
    });
    r = addToRecent(r, 40, 90, 1, 40);
    expect(r.totals).toEqual([[40, 90]]);
    expect(parseRecent('{bad')).toEqual({ totals: [], bestStreak: 0 });
  });
});
