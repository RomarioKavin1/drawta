import { useCallback, useEffect, useReducer, useRef } from 'react';
import { ROUNDS } from '../../shared/types';
import { ApiError, api, messageOf } from './api';
import { initialGame, reduce } from './gameState';

const HOW_TO_KEY = 'drawta:how-to';

// Storage can be blocked inside the Reddit iframe; then how-to shows each time.
const readSeenHowTo = (): boolean => {
  try {
    return localStorage.getItem(HOW_TO_KEY) === '1';
  } catch {
    return false;
  }
};
const writeSeenHowTo = (): void => {
  try {
    localStorage.setItem(HOW_TO_KEY, '1');
  } catch {
    // Nothing to do.
  }
};

export const useGame = () => {
  const [game, dispatch] = useReducer(reduce, initialGame);
  const busy = useRef(false);

  const load = useCallback(async (): Promise<void> => {
    try {
      const day = await api.day();
      dispatch({ type: 'loaded', day, seenHowTo: readSeenHowTo() });
    } catch (err) {
      dispatch({
        type: 'load-failed',
        message: messageOf(err),
        final: err instanceof ApiError && err.status === 409,
      });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const retry = useCallback((): void => {
    dispatch({ type: 'load' });
    void load();
  }, [load]);

  const { phase, round, day } = game;
  const proceed = useCallback((): void => {
    if (phase === 'how-to') writeSeenHowTo();
    dispatch({ type: 'continue' });
  }, [phase]);

  const lock = useCallback(
    async (answer: number[]): Promise<void> => {
      const kind = ROUNDS[round];
      if (busy.current || !kind) return;
      busy.current = true;
      dispatch({ type: 'lock' });
      try {
        dispatch({
          type: 'locked',
          response: await api.lock({ round: kind, answer }),
        });
      } catch (err) {
        // The lock may have been saved although its answer got lost, or been made in another tab.
        // A refusal (the day closed, or the rounds got out of step) is settled by showing the day as it now is.
        const refused = err instanceof ApiError && err.status === 409;
        const fresh = day?.loggedIn || refused ? await api.day().catch((e: unknown) => e) : null;
        if (fresh instanceof ApiError && fresh.status === 409) {
          dispatch({
            type: 'load-failed',
            message: messageOf(fresh),
            final: true,
          });
          return;
        }
        const now = fresh && !(fresh instanceof Error) ? (fresh as Awaited<ReturnType<typeof api.day>>) : null;
        const saved = now?.rounds.find((r) => r.round === kind);
        if (now && saved) {
          dispatch({
            type: 'locked',
            response: { result: saved, summary: now.summary },
          });
        } else if (now && refused) {
          dispatch({ type: 'loaded', day: now, seenHowTo: true });
        } else {
          dispatch({ type: 'lock-failed', message: messageOf(err) });
        }
      } finally {
        busy.current = false;
      }
    },
    [round, day]
  );

  const next = useCallback((): void => dispatch({ type: 'next' }), []);
  const dismiss = useCallback((): void => dispatch({ type: 'dismiss' }), []);

  return { game, retry, proceed, lock, next, dismiss };
};
