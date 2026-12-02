import { Hono } from 'hono';
import { dayOf } from '../core/day';
import { createDailyPost } from '../core/post';

export const scheduler = new Hono();

/** Always 200: the platform retries on other codes, which could repeat the post. */
scheduler.post('/daily-post', async (c) => {
  try {
    return c.json(await createDailyPost(dayOf(Date.now())), 200);
  } catch (error) {
    console.error('daily post failed:', error);
    return c.json({ status: 'error' }, 200);
  }
});
