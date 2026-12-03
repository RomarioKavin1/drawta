import { context, reddit, redis } from '@devvit/web/server';
import type { LeaderboardRow } from '../../shared/types';
import { expiresIn, keys } from './store';

// Streak flair

/**
 * Plain ASCII on purpose: well under Reddit's 64-character flair limit, no emoji that a
 * text-only flair setting could reject or count differently, and easy to recognise as ours.
 */
export const flairText = (streak: number): string =>
  `drawta streak: ${streak} day${streak === 1 ? '' : 's'}`;

const OURS = /^drawta streak: \d+ days?$/;

/** Whether a flair may be replaced: none at all, or one the app set. */
export const isOurs = (text: string | undefined, cssClass: string | undefined): boolean =>
  !cssClass && (!text || OURS.test(text));

/**
 * Sets the player's user flair in this subreddit to their streak. Best effort: never
 * throws, and never overwrites a flair the player or a moderator chose.
 */
export const setStreakFlair = async (username: string, streak: number): Promise<boolean> => {
  const subredditName = context.subredditName;
  if (!subredditName || streak < 1) return false;
  try {
    const user = await reddit.getUserByUsername(username);
    if (!user) return false;
    const current = await user.getUserFlairBySubreddit(subredditName);
    if (!isOurs(current?.flairText, current?.flairCssClass)) return false;
    const text = flairText(streak);
    if (current?.flairText === text) return true;
    await reddit.setUserFlair({ subredditName, username, text });
    return true;
  } catch (error) {
    console.error('streak flair failed:', error);
    return false;
  }
};

// Snoovatars

const AVATAR_TTL = 86_400;
/** Only this many leaderboard rows get an avatar, to bound lookups per request. */
export const AVATAR_ROWS = 10;

/** The snoovatar URL, cached a day in Redis (also when there is none); null on failure. */
export const avatarOf = async (username: string): Promise<string | null> => {
  const key = keys.avatar(username);
  try {
    const cached = await redis.get(key);
    if (typeof cached === 'string') return cached || null;
    const found = await reddit.getSnoovatarUrl(username);
    const url = found?.startsWith('https://') ? found : '';
    await redis.set(key, url, { expiration: expiresIn(AVATAR_TTL) });
    return url || null;
  } catch (error) {
    console.error('snoovatar lookup failed:', error);
    return null;
  }
};

/** Adds avatars to the first AVATAR_ROWS rows; the rest keep null. */
export const withAvatars = async (rows: LeaderboardRow[]): Promise<LeaderboardRow[]> =>
  Promise.all(
    rows.map(async (row, i) =>
      i < AVATAR_ROWS ? { ...row, avatarUrl: await avatarOf(row.username) } : row
    )
  );
