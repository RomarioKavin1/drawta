import { Hono } from 'hono';
import type { TriggerResponse } from '@devvit/web/shared';
import { dayOf } from '../core/day';
import { createDailyPost } from '../core/post';

export const triggers = new Hono();

/** Delivered at least once; createDailyPost makes a redelivery harmless. */
triggers.post('/on-app-install', async (c) => {
  try {
    const result = await createDailyPost(dayOf(Date.now()));
    return c.json<TriggerResponse>(
      { status: 'success', message: `Day ${result.day} post: ${result.status}` },
      200
    );
  } catch (error) {
    console.error('install post failed:', error);
    return c.json<TriggerResponse>({ status: 'error', message: 'Failed to create post' }, 400);
  }
});
