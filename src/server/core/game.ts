import { context, reddit, redis } from '@devvit/web/server';
import { isT3 } from '@devvit/web/shared';
import type {
  ChartKind,
  DayResponse,
  DaySummary,
  LeaderboardResponse,
  LockResponse,
  PreviousResponse,
  RoundResult,
  SplashResponse,
} from '../../shared/types';
import { MAX_SCORE, ROUNDS } from '../../shared/types';
import { hiddenTruth, score } from '../../shared/scoring';
import { bank } from './bank';
import { chartsForDay, cleanAnswer, rangeOf, toPublic, type DayChart } from './day';
import { setStreakFlair, withAvatars } from './social';
import * as store from './store';

/** Who is playing which post. */
export type Session = {
  day: number;
  /** The post is from an earlier run of days; nothing on it can be played. */
  retired?: boolean;
  postId: string | undefined;
  userId: string | undefined;
  username: string | undefined;
};

type ErrorStatus = 400 | 409 | 503;

/** An error the client should see, with its HTTP status. */
export class GameError extends Error {
  readonly status: ErrorStatus;
  constructor(status: ErrorStatus, message: string) {
    super(message);
    this.status = status;
  }
}

const isRound = (x: unknown): x is ChartKind => ROUNDS.some((r) => r === x);

const usernameOf = async ({ userId, username }: Session): Promise<string | undefined> =>
  username ?? (userId ? await reddit.getCurrentUsername() : undefined);

const playOf = async ({ day, userId }: Session): Promise<store.Play> =>
  userId ? await store.getPlay(day, userId) : {};

const roundResult = async (day: number, { chart, hidden }: DayChart, locked: store.Locked): Promise<RoundResult> => ({
  round: chart.kind,
  score: locked.score,
  max: MAX_SCORE[chart.kind],
  answer: locked.answer,
  truth: hiddenTruth(chart, hidden),
  crowd: await store.getCrowd(day, chart.kind, rangeOf(chart), hidden.length),
});

const summaryOf = async ({ day, userId }: Session, play: store.Play): Promise<DaySummary | null> => {
  const total = store.totalOf(play);
  if (total === null) return null;
  const [hist, streak] = await Promise.all([store.getHistogram(day), store.getStreak(userId, day)]);
  return {
    total,
    beats: store.beats(hist, total),
    players: store.countPlayers(hist),
    streak,
  };
};

const RETIRED = "This post has ended. Today's charts are in the newest drawta post.";
const CLOSED = "This day is over. Today's charts are in the newest drawta post.";

/** A day closes once a later day has been posted, so there is always one day to play. */
const isClosed = async (day: number): Promise<boolean> => {
  const latest = await store.getLatest();
  return latest !== null && latest.day > day;
};

export const getDay = async (session: Session): Promise<DayResponse> => {
  const { day, userId } = session;
  if (session.retired) throw new GameError(409, RETIRED);
  const closed = await isClosed(day);
  const charts = chartsForDay(bank, day);
  const play = await playOf(session);
  const rounds: Promise<RoundResult>[] = [];
  for (const c of charts) {
    const locked = play[c.chart.kind];
    if (locked) rounds.push(roundResult(day, c, locked));
  }
  const [results, streak, players, shared, summary, recent] = await Promise.all([
    Promise.all(rounds),
    store.getStreak(userId, day),
    store.getPlayers(day),
    userId ? store.hasShared(day, userId) : false,
    summaryOf(session, play),
    store.getRecent(userId),
  ]);
  return {
    day,
    charts: charts.map(({ chart, hidden }) => toPublic(chart, hidden, closed || Boolean(play[chart.kind]))),
    closed,
    answers: closed
      ? Object.fromEntries(charts.map(({ chart, hidden }) => [chart.kind, hiddenTruth(chart, hidden)]))
      : undefined,
    rounds: results,
    loggedIn: Boolean(userId),
    streak,
    players,
    shared,
    summary,
    recent,
  };
};

const PREVIOUS_DAYS = 14;

/** The daily posts before this one, newest first. Days without a post are skipped. */
export const getPrevious = async ({ day, userId }: Session): Promise<PreviousResponse> => {
  const wanted = Array.from({ length: PREVIOUS_DAYS }, (_, i) => day - 1 - i).filter((d) => d >= 0);
  const found = await Promise.all(
    wanted.map(async (d) => {
      const postId = await redis.get(store.keys.posted(d));
      if (!isT3(postId)) return null;
      return {
        day: d,
        url: `https://www.reddit.com/r/${context.subredditName}/comments/${postId.slice(3)}`,
        score: userId ? store.totalOf(await store.getPlay(d, userId)) : null,
      };
    })
  );
  return { days: found.filter((d) => d !== null) };
};

export const getSplash = async (session: Session): Promise<SplashResponse> => {
  const { day, userId } = session;
  if (session.retired)
    return {
      day,
      players: 0,
      streak: 0,
      played: false,
      charts: [],
      retired: true,
    };
  const [players, streak, play, closed] = await Promise.all([
    store.getPlayers(day),
    store.getStreak(userId, day),
    playOf(session),
    isClosed(day),
  ]);
  return {
    day,
    closed,
    players,
    streak,
    played: store.totalOf(play) !== null,
    total: store.totalOf(play),
    charts: chartsForDay(bank, day).map(({ chart }) => ({
      kind: chart.kind,
      title: chart.title,
    })),
  };
};

/** Top rows carry snoovatars; my row too when it is one of them. */
export const getLeaderboard = async (session: Session): Promise<LeaderboardResponse> => {
  const board = await store.getLeaderboard(session.day, await usernameOf(session));
  const rows = await withAvatars(board.rows);
  const me = board.me && (rows.find((r) => r.username === board.me?.username) ?? board.me);
  return { day: session.day, rows, me };
};

export const lock = async (session: Session, body: unknown): Promise<LockResponse> => {
  const { day, userId, postId } = session;
  if (typeof body !== 'object' || body === null || !('round' in body) || !('answer' in body)) {
    throw new GameError(400, 'Bad request');
  }
  if (session.retired) throw new GameError(409, RETIRED);
  if (await isClosed(day)) throw new GameError(409, CLOSED);
  const { round } = body;
  const dayChart = chartsForDay(bank, day).find((c) => c.chart.kind === round);
  if (!isRound(round) || !dayChart) throw new GameError(400, 'Unknown round');
  const { chart, hidden } = dayChart;
  const answer = cleanAnswer(chart, hidden, body.answer);
  if (!answer) throw new GameError(400, 'Bad answer');
  const locked = { answer, score: score(chart, hidden, answer) };

  // Logged out, the real values would come back with nothing saved: a free look at the answers.
  if (!userId) throw new GameError(409, 'Log in to play');

  const latest = await store.getLatest();
  const username = await usernameOf(session);
  const countsForStreak = latest !== null && latest.day === day && latest.postId === postId;
  const finishing = countsForStreak && round === ROUNDS[ROUNDS.length - 1];
  const streakBefore = finishing ? await redis.get(store.keys.streak(userId)) : undefined;
  const outcome = await store.lockRound({
    day,
    userId,
    username,
    round,
    locked,
    countsForStreak,
  });
  if (outcome === 'already') throw new GameError(409, 'This round is already locked');
  if (outcome === 'order') throw new GameError(409, 'Lock the earlier rounds first');
  if (outcome === 'busy') throw new GameError(503, 'Please try again');

  try {
    await store.addToCrowd(day, round, rangeOf(chart), locked);
  } catch (error) {
    console.error('crowd update failed:', error);
  }
  if (finishing && username) {
    const streakAfter = await redis.get(store.keys.streak(userId));
    const streak = store.parseStreak(streakAfter);
    if (streakAfter !== streakBefore && streak?.day === day) {
      await setStreakFlair(username, streak.count);
    }
  }
  return {
    result: await roundResult(day, dayChart, locked),
    summary: await summaryOf(session, await playOf(session)),
  };
};
