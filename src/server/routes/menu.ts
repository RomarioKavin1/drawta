import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { dayOf } from '../core/day';
import { createOrReplaceDailyPost } from '../core/post';

export const menu = new Hono();

menu.post('/post-today', async (c) => {
  try {
    const result = await createOrReplaceDailyPost(dayOf(Date.now()));
    if (result.status === 'busy') {
      return c.json<UiResponse>({ showToast: "Today's post is being created" }, 200);
    }
    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${result.postId}`,
      },
      200
    );
  } catch (error) {
    console.error('menu post failed:', error);
    return c.json<UiResponse>({ showToast: 'Failed to create post' }, 400);
  }
});
