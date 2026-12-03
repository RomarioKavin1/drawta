import { context, reddit, redis } from '@devvit/web/server';
import { isT1, isT3, type T3 } from '@devvit/web/shared';
import { MAX_SCORE, ROUNDS } from '../../shared/types';
import { bank } from './bank';
import { chartsForDay, RUN, titleForDay } from './day';
import * as store from './store';

/** How long a half-finished post creation blocks another attempt. */
const CLAIM_SECONDS = 120;

export type DailyPost = { status: 'created' | 'exists'; day: number; postId: T3 } | { status: 'busy'; day: number };

/** Yesterday's average and hardest chart, or null when nobody finished. */
const yesterdayText = async (day: number): Promise<string | null> => {
  if (day < 1) return null;
  const hist = await store.getHistogram(day - 1);
  const players = store.countPlayers(hist);
  if (players === 0) return null;
  let sum = 0;
  for (const [s, n] of hist) sum += s * n;
  const average = `Yesterday's average score: ${Math.round(sum / players)}/100.`;

  const charts = chartsForDay(bank, day - 1);
  let hardest: { quality: number; text: string } | null = null;
  for (const { chart } of charts) {
    const mean = await store.getRoundAverage(day - 1, chart.kind);
    if (mean === null) continue;
    const max = MAX_SCORE[chart.kind];
    if (!hardest || mean / max < hardest.quality) {
      const text = `Hardest chart: ${chart.title} (average ${Math.round(mean)}/${max}).`;
      hardest = { quality: mean / max, text };
    }
  }
  return hardest ? `${average} ${hardest.text}` : average;
};

/** The app comment. Its id is stored only if it really is stickied: shares reply to it. */
const addComment = async (postId: T3, day: number): Promise<void> => {
  const yesterday = await yesterdayText(day);
  const invite = 'Scores shared from the game appear as replies to this comment.';
  const comment = await reddit.submitComment({
    id: postId,
    text: yesterday ? `${yesterday}\n\n${invite}` : invite,
    runAs: 'APP',
  });
  await comment.distinguish(true);
  if (!comment.stickied) return;
  await redis.set(store.keys.sticky(postId), comment.id, {
    expiration: store.expiresIn(store.TTL),
  });
};

/** Whether the post was deleted or removed. A failed lookup counts as still there. */
const isGone = async (postId: T3): Promise<boolean> => {
  try {
    const post = await reddit.getPostById(postId);
    return post.removed || post.removedByCategory !== undefined;
  } catch (error) {
    console.error('post lookup failed:', error);
    return false;
  }
};

/** For the moderator menu: lets a deleted or removed post of `day` be made again. */
export const createOrReplaceDailyPost = async (day: number): Promise<DailyPost> => {
  const result = await createDailyPost(day);
  if (result.status !== 'exists' || !(await isGone(result.postId))) return result;
  await redis.del(store.keys.posted(day));
  return createDailyPost(day);
};

/**
 * Creates the post of `day` once. The claim is taken with SET NX and read back, so
 * it holds whatever Devvit returns for a refused NX. Throws if Reddit refuses the post.
 */
export const createDailyPost = async (day: number): Promise<DailyPost> => {
  const key = store.keys.posted(day);
  const claim = `claim:${crypto.randomUUID()}`;
  await redis.set(key, claim, {
    nx: true,
    expiration: store.expiresIn(CLAIM_SECONDS),
  });
  const holder = await redis.get(key);
  if (isT3(holder)) return { status: 'exists', day, postId: holder };
  if (holder !== claim) return { status: 'busy', day };

  // If this throws, Reddit may still have made the post (a timeout), so the claim is left to expire
  // rather than freed at once: a quick retry cannot post the same day twice.
  const post = await reddit.submitCustomPost({
    title: titleForDay(bank, day),
    subredditName: context.subredditName,
    postData: { day, run: RUN },
  });
  const postId: T3 = post.id;

  const expiration = store.expiresIn(store.TTL);
  try {
    const before = await store.getLatest();
    if (before && before.day < day) {
      await redis.set(store.keys.prevPosted(day), String(before.day), {
        expiration,
      });
    }
    await redis.set(key, postId, { expiration });
    await redis.set(store.keys.latest, `${day}:${postId}`, { expiration });
  } catch (error) {
    // The post exists: report success so nothing retries and posts the day again.
    console.error('recording the daily post failed:', error);
  }
  try {
    await addComment(postId, day);
  } catch (error) {
    console.error('daily comment failed:', error);
  }
  return { status: 'created', day, postId };
};

/**
 * Replies to the stickied comment as the player. Only after an explicit tap, only
 * once the day is finished, and only one comment per player and day.
 */
export const shareScore = async (
  day: number,
  userId: string | undefined,
  postId: string | undefined
): Promise<boolean> => {
  if (!userId || !postId) return false;
  const [play, sticky] = await Promise.all([store.getPlay(day, userId), redis.get(store.keys.sticky(postId))]);
  const total = store.totalOf(play);
  if (total === null || !isT1(sticky)) return false;

  const key = store.keys.play(day, userId);
  if (!(await redis.hSetNX(key, 'shared', '1'))) return true;
  try {
    await store.ensureTtl(key);
    const parts = ROUNDS.map((r) => `${r} ${play[r]?.score ?? 0}/${MAX_SCORE[r]}`);
    await reddit.submitComment({
      id: sticky,
      text: `I scored ${total}/100 on drawta Day ${day} (${parts.join(', ')}).`,
      runAs: 'USER',
    });
    return true;
  } catch (error) {
    console.error('share failed:', error);
    await redis.hDel(key, ['shared']);
    return false;
  }
};
