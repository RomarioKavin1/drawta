import { describe, expect, it } from 'vitest';
import type { ChartKind, DayResponse, PublicChart, RoundResult } from '../../shared/types';
import { ROUNDS } from '../../shared/types';
import { initialGame, reduce, summaryOf } from './gameState';

const chart = (kind: ChartKind): PublicChart => ({
  id: kind, kind, title: 't', unit: 'u', source: 's', sourceUrl: '', license: 'CC0', tags: [],
  labels: ['a', 'b'], values: [1, null], hidden: [1], yMin: 0, yMax: 10,
});
const result = (round: ChartKind, score = 10): RoundResult => ({
  round, score, max: 30, answer: [1], truth: [2], crowd: null,
});
const day = (over: Partial<DayResponse> = {}): DayResponse => ({
  day: 4, charts: ROUNDS.map(chart), rounds: [], loggedIn: true, streak: 2, players: 5, shared: false, summary: null, ...over,
});
const load = (d: DayResponse, seenHowTo = true) =>
  reduce(initialGame, { type: 'loaded', day: d, seenHowTo });

describe('game state', () => {
  it('shows how-to on the first visit only', () => {
    expect(load(day(), true).phase).toBe('round');
    expect(load(day(), false).phase).toBe('how-to');
    expect(reduce(load(day(), false), { type: 'continue' }).phase).toBe('round');
  });
  it('resumes at the first unlocked round', () => {
    expect(load(day({ rounds: [result('line')] }), false)).toMatchObject({ phase: 'round', round: 1 });
  });
  it('goes to already-played when every round is locked', () => {
    const g = load(day({ rounds: ROUNDS.map((k) => result(k)) }));
    expect(g.phase).toBe('already-played');
    expect(summaryOf(g).total).toBe(30);
  });
  it('shows the logged-out notice, then plays', () => {
    const g = load(day({ loggedIn: false }), false);
    expect(g.phase).toBe('logged-out');
    const h = reduce(g, { type: 'continue' });
    expect(h.phase).toBe('how-to');
    expect(reduce(h, { type: 'continue' }).phase).toBe('round');
  });
  it('plays through to the result', () => {
    let g = load(day());
    for (const kind of ROUNDS) {
      g = reduce(g, { type: 'lock' });
      expect(g.locking).toBe(true);
      g = reduce(g, { type: 'locked', response: { result: result(kind), summary: null } });
      expect(g).toMatchObject({ phase: 'reveal', locking: false });
      g = reduce(g, { type: 'next' });
    }
    expect(g.phase).toBe('result');
    expect(summaryOf(g)).toMatchObject({ total: 30, beats: null });
  });
  it('stays in the round after a failed lock', () => {
    const g = reduce(reduce(load(day()), { type: 'lock' }), { type: 'lock-failed', message: 'x' });
    expect(g).toMatchObject({ phase: 'round', locking: false, message: 'x' });
  });
  it('is an error when a chart is missing', () => {
    expect(load(day({ charts: [chart('line')] })).phase).toBe('error');
  });
});
