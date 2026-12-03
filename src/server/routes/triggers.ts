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

/** After an upgrade: post today's charts if today has no post yet (a restarted day count starts at once). */
triggers.post('/on-app-upgrade', async (c) => {
  try {
    const result = await createDailyPost(dayOf(Date.now()));
    return c.json<TriggerResponse>(
      { status: 'success', message: `Day ${result.day} post: ${result.status}` },
      200
    );
  } catch (error) {
    console.error('upgrade post failed:', error);
    return c.json<TriggerResponse>({ status: 'error', message: 'Failed to create post' }, 400);
  }
});
