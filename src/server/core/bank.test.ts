import { describe, expect, it } from 'vitest';
import { hiddenIndexes, lazyQuality, score } from '../../shared/scoring';
import { MAX_SCORE } from '../../shared/types';
import { bank } from './bank';
import { chartsForDay, toPublic } from './day';

describe('the real bank', () => {
  it('has at least 60 charts of each kind', () => {
    for (const kind of ['line', 'bar', 'pie'] as const) {
      expect(bank[kind].length).toBeGreaterThanOrEqual(60);
    }
  });

  it('gives a year of days with no repeat inside a cycle, no leak and no lazy win', () => {
    const seen = new Map<string, number>();
    for (let day = 0; day < 365; day++) {
      const charts = chartsForDay(bank, day);
      expect(charts.map((c) => c.chart.kind)).toEqual(['line', 'bar', 'pie']);
      for (const { chart, hidden } of charts) {
        const size = bank[chart.kind].length;
        const last = seen.get(chart.id);
        if (last !== undefined) expect(Math.floor(day / size)).not.toBe(Math.floor(last / size));
        seen.set(chart.id, day);
        const pub = toPublic(chart, hidden, false);
        expect(hidden.every((i) => pub.values[i] === null)).toBe(true);
        expect(pub.sourceUrl).toBe('');
        expect(lazyQuality(chart, hidden)).toBeLessThanOrEqual(0.3);
        const truth = hidden.map((i) => chart.values[i] ?? 0);
        expect(score(chart, hidden, truth)).toBe(MAX_SCORE[chart.kind]);
        expect(hiddenIndexes(chart, 0).length).toBeGreaterThan(0);
      }
    }
  });
});
