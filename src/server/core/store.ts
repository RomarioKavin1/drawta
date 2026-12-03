import { redis } from '@devvit/web/server';
import type { ChartKind, LeaderboardRow, RecentStats } from '../../shared/types';
import { ROUNDS } from '../../shared/types';
import { dayOf, RUN } from './day';

/** 30 days, the longest any key may live. */
export const TTL = 30 * 86_400;
export const MIN_PLAYERS = 10;

export const keys = {
  play: (day: number, userId: string) => `r${RUN}:play:${day}:${userId}`,
  agg: (day: number, round: ChartKind) => `r${RUN}:agg:${day}:${round}`,
  hist: (day: number) => `r${RUN}:hist:${day}`,
  lb: (day: number) => `r${RUN}:lb:${day}`,
  /** Streak of each player on the leaderboard of `day`, by username. */
  lbStreak: (day: number) => `r${RUN}:lbstreak:${day}`,
  streak: (userId: string) => `r${RUN}:streak:${userId}`,
  /** The player's totals of the last 30 days and best streak; see Recent. */
  stats: (userId: string) => `r${RUN}:stats:${userId}`,
  /** A cached snoovatar URL, '' for none. Public data, kept one day. */
  avatar: (username: string) => `avatar:${username}`,
  posted: (day: number) => `r${RUN}:posted:${day}`,
  /** The day posted just before `day` (normally day - 1; earlier when a daily post was missed). */
  prevPosted: (day: number) => `r${RUN}:prev:${day}`,
  /** The newest daily post, as "day:postId". */
  latest: `r${RUN}:latest`,
  /** The app's stickied comment on a post. */
  sticky: (postId: string) => `sticky:${postId}`,
};

export const expiresIn = (seconds: number): Date => new Date(Date.now() + seconds * 1000);

const needsTtl = async (key: string): Promise<boolean> => (await redis.expireTime(key)) <= 0;

/** Sets the TTL once, so later writes never keep stored user data past 30 days. */
export const ensureTtl = async (key: string): Promise<void> => {
  if (await needsTtl(key)) await redis.expire(key, TTL);
};

// Plays

export type Locked = { answer: number[]; score: number };
export type Play = Partial<Record<ChartKind, Locked>>;

const parseLocked = (raw: string | undefined): Locked | undefined => {
  if (!raw) return undefined;
  const data: unknown = JSON.parse(raw);
  if (typeof data !== 'object' || data === null || !('answer' in data) || !('score' in data)) {
    return undefined;
  }
  const { answer, score } = data;
  if (!Array.isArray(answer) || typeof score !== 'number') return undefined;
  return { answer: answer.map(Number), score };
};

export const getPlay = async (day: number, userId: string): Promise<Play> => {
  const raw = await redis.hGetAll(keys.play(day, userId));
  const play: Play = {};
  for (const round of ROUNDS) {
    const locked = parseLocked(raw[round]);
    if (locked) play[round] = locked;
  }
  return play;
};

/** Whether the player's share comment for `day` was posted. */
export const hasShared = async (day: number, userId: string): Promise<boolean> =>
  (await redis.hGet(keys.play(day, userId), 'shared')) === '1';

/** Total score once all three rounds are locked, else null. */
export const totalOf = (play: Play): number | null => {
  let total = 0;
  for (const round of ROUNDS) {
    const locked = play[round];
    if (!locked) return null;
    total += locked.score;
  }
  return total;
};

// Streaks

export type Streak = { day: number; count: number };

export const parseStreak = (raw: string | undefined): Streak | null => {
  if (!raw) return null;
  const [day, count] = raw.split(':').map(Number);
  return day !== undefined && count !== undefined ? { day, count } : null;
};

/**
 * The streak after finishing `day`. Counts a day once and never goes back in time. `before` is the
 * day posted before this one, so a daily post that never went up does not break anyone's streak.
 */
export const nextStreak = (prev: Streak | null, day: number, before = day - 1): Streak => {
  if (prev && prev.day >= day) return prev;
  return {
    day,
    count: prev && (prev.day === before || prev.day === day - 1) ? prev.count + 1 : 1,
  };
};

/** The day posted before `day`; day - 1 when nothing was recorded. */
export const getPrevPosted = async (day: number): Promise<number> => {
  const raw = Number(await redis.get(keys.prevPosted(day)));
  return Number.isInteger(raw) && raw >= 0 && raw < day ? raw : day - 1;
};

export const getLatest = async (): Promise<{
  day: number;
  postId: string;
} | null> => {
  const [day, postId] = ((await redis.get(keys.latest)) ?? '').split(':');
  return day && postId ? { day: Number(day), postId } : null;
};

/** The streak to show: zero once a whole daily post was missed. */
export const getStreak = async (userId: string | undefined, day: number): Promise<number> => {
  if (!userId) return 0;
  const [raw, latest] = await Promise.all([redis.get(keys.streak(userId)), getLatest()]);
  const streak = parseStreak(raw);
  const before = latest ? await getPrevPosted(latest.day) : day - 1;
  return streak && streak.day >= before ? streak.count : 0;
};

// Recent stats

/** How many days of totals the stats key keeps. */
export const RECENT_DAYS = 30;

/**
 * Stored as JSON: totals by day (pruned to the last RECENT_DAYS) and the best streak.
 * No answers. The key's TTL is renewed on every finished day, so the best streak is
 * forgotten only after 30 days without one.
 */
export type Recent = {
  totals: [day: number, total: number][];
  bestStreak: number;
};

/** Entries older than RECENT_DAYS before `today` are dropped. */
const inWindow = (day: number, today: number) => day > today - RECENT_DAYS;

export const parseRecent = (raw: string | undefined): Recent => {
  const empty: Recent = { totals: [], bestStreak: 0 };
  if (!raw) return empty;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null) return empty;
    const totals =
      'totals' in data && Array.isArray(data.totals)
        ? data.totals.flatMap((x: unknown): [number, number][] =>
            Array.isArray(x) && typeof x[0] === 'number' && typeof x[1] === 'number' ? [[x[0], x[1]]] : []
          )
        : [];
    const bestStreak = 'bestStreak' in data && typeof data.bestStreak === 'number' ? data.bestStreak : 0;
    return { totals, bestStreak };
  } catch {
    return empty;
  }
};

/** Adds a finished day (once) and a streak, and prunes old days. */
export const addToRecent = (prev: Recent, day: number, total: number, streak: number, today: number): Recent => ({
  totals: [
    ...prev.totals.filter(([d]) => d !== day && inWindow(d, today)),
    ...(inWindow(day, today) ? [[day, total] as [number, number]] : []),
  ].sort((a, b) => a[0] - b[0]),
  bestStreak: Math.max(prev.bestStreak, streak),
});

export const summarizeRecent = ({ totals, bestStreak }: Recent, today: number): RecentStats => {
  const kept = totals.filter(([d]) => inWindow(d, today)).map(([, t]) => t);
  const days = kept.length;
  return {
    days,
    best: days ? Math.max(...kept) : null,
    average: days ? Math.round(kept.reduce((s, t) => s + t, 0) / days) : null,
    bestStreak,
  };
};

export const getRecent = async (userId: string | undefined): Promise<RecentStats | null> =>
  userId ? summarizeRecent(parseRecent(await redis.get(keys.stats(userId))), dayOf(Date.now())) : null;

// Locking

export type LockOutcome = 'locked' | 'already' | 'order' | 'busy';
export type LockInput = {
  day: number;
  userId: string;
  /** Needed for the leaderboard; undefined skips it. */
  username: string | undefined;
  round: ChartKind;
  locked: Locked;
  /** True only when playing the newest daily post. */
  countsForStreak: boolean;
};

/**
 * Stores a round in one transaction, together with the histogram, leaderboard and
 * streak when it completes the day. The value carries a random token and is read
 * back, because how Devvit's exec() signals an aborted transaction is undocumented.
 */
export const lockRound = async (input: LockInput): Promise<LockOutcome> => {
  const { day, userId, username, round, locked, countsForStreak } = input;
  const playKey = keys.play(day, userId);
  const streakKey = keys.streak(userId);
  const histKey = keys.hist(day);
  const lbKey = keys.lb(day);
  const statsKey = keys.stats(userId);
  const value = JSON.stringify({ ...locked, token: crypto.randomUUID() });

  for (let attempt = 0; attempt < 3; attempt++) {
    const tx = await redis.watch(playKey, streakKey, statsKey);
    let stage: 'watch' | 'multi' | 'done' = 'watch';
    try {
      const play = await getPlay(day, userId);
      if (play[round]) return 'already';
      const previous = ROUNDS.slice(0, ROUNDS.indexOf(round));
      if (previous.some((r) => !play[r])) return 'order';

      const total = totalOf({ ...play, [round]: locked });
      const playTtl = await needsTtl(playKey);
      const histTtl = total !== null && (await needsTtl(histKey));
      const lbTtl = total !== null && (await needsTtl(lbKey));
      const streak =
        total !== null && countsForStreak
          ? nextStreak(parseStreak(await redis.get(streakKey)), day, await getPrevPosted(day))
          : null;
      const recent =
        total !== null
          ? addToRecent(parseRecent(await redis.get(statsKey)), day, total, streak?.count ?? 0, dayOf(Date.now()))
          : null;

      await tx.multi();
      stage = 'multi';
      await tx.hSetNX(playKey, round, value);
      if (playTtl) await tx.expire(playKey, TTL);
      if (total !== null) {
        await tx.hIncrBy(histKey, String(total), 1);
        if (histTtl) await tx.expire(histKey, TTL);
        if (username) {
          await tx.zAdd(lbKey, { member: username, score: total });
          if (lbTtl) await tx.expire(lbKey, TTL);
          await tx.hSet(keys.lbStreak(day), {
            [username]: String(streak?.count ?? 0),
          });
          if (lbTtl) await tx.expire(keys.lbStreak(day), TTL);
        }
        if (streak) {
          await tx.set(streakKey, `${streak.day}:${streak.count}`, {
            expiration: expiresIn(TTL),
          });
        }
        if (recent) {
          await tx.set(statsKey, JSON.stringify(recent), {
            expiration: expiresIn(TTL),
          });
        }
      }
      stage = 'done';
      await tx.exec();
    } catch (error) {
      console.error(`lock attempt ${attempt + 1} failed:`, error);
    } finally {
      try {
        if (stage === 'watch') await tx.unwatch();
        if (stage === 'multi') await tx.discard();
      } catch (error) {
        console.error('closing a transaction failed:', error);
      }
    }
    const stored = await redis.hGet(playKey, round);
    if (stored === value) return 'locked';
    if (stored) return 'already';
  }
  return 'busy';
};

// Running sums per round

/** hIncrBy only takes whole numbers, so answers are summed in steps of the chart's range. */
const STEPS = 10_000;
type Range = { yMin: number; yMax: number };

export const addToCrowd = async (
  day: number,
  round: ChartKind,
  { yMin, yMax }: Range,
  { answer, score }: Locked
): Promise<void> => {
  const key = keys.agg(day, round);
  const span = yMax - yMin || 1;
  await Promise.all([
    ...answer.map((x, i) => redis.hIncrBy(key, `p${i}`, Math.round(((x - yMin) / span) * STEPS))),
    redis.hIncrBy(key, 's', score),
    redis.hIncrBy(key, 'n', 1),
  ]);
  await ensureTtl(key);
};

export const getCrowd = async (
  day: number,
  round: ChartKind,
  { yMin, yMax }: Range,
  points: number
): Promise<{ players: number; mean: number[] } | null> => {
  const agg = await redis.hGetAll(keys.agg(day, round));
  const players = Number(agg.n ?? 0);
  if (players < MIN_PLAYERS) return null;
  const mean = Array.from(
    { length: points },
    (_, i) => yMin + (Number(agg[`p${i}`] ?? 0) / players / STEPS) * (yMax - yMin)
  );
  return { players, mean };
};

/** Players who locked at least the first round. */
export const getPlayers = async (day: number): Promise<number> =>
  Number((await redis.hGet(keys.agg(day, 'line'), 'n')) ?? 0);

/** Mean score of a round, or null when nobody played it. */
export const getRoundAverage = async (day: number, round: ChartKind): Promise<number | null> => {
  const agg = await redis.hGetAll(keys.agg(day, round));
  const n = Number(agg.n ?? 0);
  return n > 0 ? Number(agg.s ?? 0) / n : null;
};

// Histogram and leaderboard

/** Number of players by total score. */
export type Histogram = Map<number, number>;

export const getHistogram = async (day: number): Promise<Histogram> =>
  new Map(Object.entries(await redis.hGetAll(keys.hist(day))).map(([k, v]) => [Number(k), Number(v)]));

export const countPlayers = (hist: Histogram): number => [...hist.values()].reduce((s, n) => s + n, 0);

/** Percent of the other players with a lower total, or null below MIN_PLAYERS. */
export const beats = (hist: Histogram, total: number): number | null => {
  const players = countPlayers(hist);
  if (players < MIN_PLAYERS) return null;
  let below = 0;
  for (const [s, n] of hist) if (s < total) below += n;
  return Math.min(100, Math.floor((100 * below) / (players - 1)));
};

/** Equal scores share a rank. */
export const getLeaderboard = async (
  day: number,
  username: string | undefined
): Promise<{ rows: LeaderboardRow[]; me: LeaderboardRow | null }> => {
  const key = keys.lb(day);
  const top = await redis.zRange(key, 0, 49, { by: 'rank', reverse: true });
  const streaks =
    top.length > 0
      ? await redis.hMGet(
          keys.lbStreak(day),
          top.map((x) => x.member)
        )
      : [];
  const rows = top.map(({ member, score }, i) => ({
    rank: top.findIndex((x) => x.score === score) + 1,
    username: member,
    score,
    streak: Number(streaks[i] ?? 0) || 0,
    avatarUrl: null,
  }));
  if (!username) return { rows, me: null };
  const mine = rows.find((r) => r.username === username);
  if (mine) return { rows, me: mine };
  const score = await redis.zScore(key, username);
  if (score === undefined) return { rows, me: null };
  let rank = 1;
  for (const [s, n] of await getHistogram(day)) if (s > score) rank += n;
  const own = Number(await redis.hGet(keys.lbStreak(day), username)) || 0;
  return { rows, me: { rank, username, score, streak: own, avatarUrl: null } };
};
