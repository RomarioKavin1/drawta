import type { ChartKind, DayResponse, DaySummary, LockResponse, PublicChart, RoundResult } from '../../shared/types';
import { ROUNDS } from '../../shared/types';

export type Phase =
  'loading' | 'error' | 'logged-out' | 'how-to' | 'round' | 'reveal' | 'result' | 'already-played' | 'closed';

export type Game = {
  phase: Phase;
  day: DayResponse | null;
  /** Index in ROUNDS of the round being played or revealed. */
  round: number;
  results: RoundResult[];
  summary: DaySummary | null;
  locking: boolean;
  /** Why loading or locking failed. */
  message: string | null;
  /** The error cannot go away by trying again (the post has ended). */
  final?: boolean;
  seenHowTo: boolean;
};

export type Action =
  | { type: 'load' }
  | { type: 'loaded'; day: DayResponse; seenHowTo: boolean }
  | { type: 'load-failed'; message: string; final?: boolean }
  | { type: 'dismiss' }
  | { type: 'continue' }
  | { type: 'lock' }
  | { type: 'locked'; response: LockResponse }
  | { type: 'lock-failed'; message: string }
  | { type: 'next' };

export const initialGame: Game = {
  phase: 'loading',
  day: null,
  round: 0,
  results: [],
  summary: null,
  locking: false,
  message: null,
  seenHowTo: true,
};

/** Index of the first round not locked yet, or ROUNDS.length when done. */
export const nextRound = (results: readonly RoundResult[]): number => {
  const i = ROUNDS.findIndex((kind) => !results.some((r) => r.round === kind));
  return i < 0 ? ROUNDS.length : i;
};

export const chartOf = (day: DayResponse, kind: ChartKind): PublicChart | undefined =>
  day.charts.find((c) => c.kind === kind);

/** The server's summary, or a local one for players whose results aren't saved. */
export const summaryOf = (game: Game): DaySummary =>
  game.summary ?? {
    total: game.results.reduce((s, r) => s + r.score, 0),
    beats: null,
    players: game.day?.players ?? 0,
    streak: game.day?.streak ?? 0,
  };

const startPhase = (game: Game): Phase => (game.seenHowTo || game.results.length > 0 ? 'round' : 'how-to');

const loaded = (day: DayResponse, seenHowTo: boolean): Game => {
  const base: Game = {
    ...initialGame,
    day,
    seenHowTo,
    results: day.rounds,
    summary: day.summary,
    round: nextRound(day.rounds),
  };
  if (ROUNDS.some((kind) => !chartOf(day, kind))) {
    return {
      ...base,
      phase: 'error',
      message: 'The charts for this day are not ready yet.',
    };
  }
  if (day.closed) return { ...base, phase: 'closed' };
  if (base.round >= ROUNDS.length) return { ...base, phase: 'already-played' };
  return { ...base, phase: day.loggedIn ? startPhase(base) : 'logged-out' };
};

export const reduce = (game: Game, action: Action): Game => {
  switch (action.type) {
    case 'load':
      return initialGame;
    case 'loaded':
      return loaded(action.day, action.seenHowTo);
    case 'load-failed':
      return {
        ...game,
        phase: 'error',
        message: action.message,
        final: action.final === true,
      };
    case 'continue':
      if (game.phase === 'logged-out') return { ...game, phase: startPhase(game) };
      if (game.phase === 'how-to') return { ...game, phase: 'round', seenHowTo: true };
      return game;
    case 'lock':
      return { ...game, locking: true, message: null };
    case 'dismiss':
      return game.message ? { ...game, message: null } : game;
    case 'lock-failed':
      return { ...game, locking: false, message: action.message };
    case 'locked': {
      const { result, summary } = action.response;
      return {
        ...game,
        phase: 'reveal',
        locking: false,
        message: null,
        round: ROUNDS.indexOf(result.round),
        results: [...game.results.filter((r) => r.round !== result.round), result],
        summary: summary ?? game.summary,
      };
    }
    case 'next': {
      if (game.phase !== 'reveal') return game;
      const round = nextRound(game.results);
      return {
        ...game,
        round,
        phase: round >= ROUNDS.length ? 'result' : 'round',
      };
    }
  }
};
