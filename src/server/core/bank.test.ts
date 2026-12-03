import { describe, expect, it } from 'vitest';
import { hiddenIndexes, lazyQuality, score } from '../../shared/scoring';
import { MAX_SCORE } from '../../shared/types';
import { bank } from './bank';
import { chartsForDay, titleForDay, TITLE_MAX, toPublic } from './day';

describe('the real bank', () => {
  it('has at least 60 charts of each kind', () => {
    for (const kind of ['line', 'bar', 'pie'] as const) {
      expect(bank[kind].length).toBeGreaterThanOrEqual(60);
    }
  });

  const pinnedIds = [...new Set(Object.values(bank.pinned ?? {}).flat())];

  it('never shows a chart twice in the first ninety days', () => {
    const seen = new Set<string>();
    for (let day = 0; day < 90; day++) {
      for (const { chart } of chartsForDay(bank, day)) {
        expect(seen.has(chart.id), `${chart.id} again on day ${day}`).toBe(false);
        seen.add(chart.id);
      }
    }
  });

  it('gives a year of days with no repeat inside a cycle, no leak and no lazy win', () => {
    const seen = new Map<string, number>();
    for (let day = 0; day < 365; day++) {
      const charts = chartsForDay(bank, day);
      expect(charts.map((c) => c.chart.kind)).toEqual(['line', 'bar', 'pie']);
      for (const { chart, hidden } of charts) {
        // Shuffled days draw from the charts no pinned day uses.
        const size = bank[chart.kind].length - pinnedIds.filter((id) => bank[chart.kind].some((c) => c.id === id)).length;
        const last = seen.get(chart.id);
        // Pinned days kept their charts when the bank changed; those may come round once more.
        if (last !== undefined && !bank.pinned?.[last] && !bank.pinned?.[day]) {
          expect(Math.floor(day / size)).not.toBe(Math.floor(last / size));
        }
        if (!bank.pinned?.[day] || last === undefined) seen.set(chart.id, day);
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

  it('titles every post from chart titles only, never a hidden value', () => {
    let topical = 0;
    for (let day = 0; day < 400; day++) {
      const title = titleForDay(bank, day);
      expect(title.length).toBeLessThanOrEqual(TITLE_MAX);
      const prefix = `drawta Day ${day}: `;
      expect(title.startsWith(prefix)).toBe(true);
      const rest = title.slice(prefix.length);
      if (rest !== 'three charts to finish') topical++;
      // No digits at all after the day number, so no value can be in the title.
      expect(rest).not.toMatch(/\d/);
      for (const { chart, hidden } of chartsForDay(bank, day)) {
        for (const i of hidden) expect(rest).not.toContain(String(chart.values[i]));
      }
    }
    expect(topical).toBeGreaterThan(350);
  });
});
