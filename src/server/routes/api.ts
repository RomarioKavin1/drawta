import { Hono } from 'hono';
import { context } from '@devvit/web/server';
import type {
  DayResponse,
  ErrorResponse,
  LeaderboardResponse,
  LockResponse,
  PreviousResponse,
  ShareResponse,
  SplashResponse,
} from '../../shared/types';
import { dayOf, RUN } from '../core/day';
import { GameError, getDay, getLeaderboard, getPrevious, getSplash, lock, type Session } from '../core/game';
import { shareScore } from '../core/post';

export const api = new Hono();

/** The day comes from the post; today only when the post carries none. */
const session = (): Session => {
  const day = context.postData?.day;
  const run = context.postData?.run;
  const fromPost = typeof day === 'number' && Number.isInteger(day) && day >= 0;
  return {
    day: fromPost ? day : dayOf(Date.now()),
    // A post from before the day count restarted: its day number now means another day.
    retired: fromPost && run !== RUN,
    postId: context.postId,
    userId: context.userId,
    username: context.username,
  };
};

api.onError((error, c) => {
  if (error instanceof GameError) {
    return c.json<ErrorResponse>({ status: 'error', message: error.message }, error.status);
  }
  console.error(`${c.req.path} failed:`, error);
  return c.json<ErrorResponse>({ status: 'error', message: 'Something went wrong' }, 500);
});

/** A retired post only shows its splash and its ended state; nothing else answers. */
api.use('*', async (c, next) => {
  const path = c.req.path;
  if (session().retired && !path.endsWith('/splash') && !path.endsWith('/day')) {
    throw new GameError(409, "This post has ended. Today's charts are in the newest drawta post.");
  }
  await next();
});

api.get('/splash', async (c) => c.json<SplashResponse>(await getSplash(session())));

api.get('/day', async (c) => c.json<DayResponse>(await getDay(session())));

/** The day again, but only once all three rounds are locked. */
api.get('/result', async (c) => {
  const day = await getDay(session());
  if (!day.summary) throw new GameError(409, 'Finish all three rounds first');
  return c.json<DayResponse>(day);
});

api.get('/leaderboard', async (c) => c.json<LeaderboardResponse>(await getLeaderboard(session())));

api.get('/previous', async (c) => c.json<PreviousResponse>(await getPrevious(session())));

api.post('/lock', async (c) => {
  const body: unknown = await c.req.json().catch(() => null);
  return c.json<LockResponse>(await lock(session(), body));
});

api.post('/share', async (c) => {
  const { day, userId, postId } = session();
  return c.json<ShareResponse>({ ok: await shareScore(day, userId, postId) });
});
