import { useCallback, useEffect, useReducer, useRef } from 'react';
import { ROUNDS } from '../../shared/types';
import { api, messageOf } from './api';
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
      dispatch({ type: 'load-failed', message: messageOf(err) });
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
        dispatch({ type: 'locked', response: await api.lock({ round: kind, answer }) });
      } catch (err) {
        // The lock may have been saved although its answer got lost, or been made in another tab.
        const fresh = day?.loggedIn ? await api.day().catch(() => null) : null;
        const saved = fresh?.rounds.find((r) => r.round === kind);
        if (fresh && saved) {
          dispatch({ type: 'locked', response: { result: saved, summary: fresh.summary } });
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

  return { game, retry, proceed, lock, next };
};
