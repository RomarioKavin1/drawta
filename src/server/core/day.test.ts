import { describe, expect, it } from 'vitest';
import { chartsForDay, cleanAnswer, dayOf, LAUNCH, toPublic, type Bank } from './day';
import { fallbackBank } from './fallbackBank';

const many = <T extends { id: string }>(charts: readonly T[], n: number): T[] =>
  Array.from({ length: n }, (_, i) => charts.slice(i % charts.length)[0]).flatMap((c, i) =>
    c ? [{ ...c, id: `${c.id}-${i}` }] : []
  );
const bank: Bank = {
  line: many(fallbackBank.line, 7),
  bar: many(fallbackBank.bar, 5),
  pie: many(fallbackBank.pie, 11),
};

describe('day number', () => {
  it('counts whole UTC days and never goes negative', () => {
    expect(dayOf(LAUNCH)).toBe(0);
    expect(dayOf(LAUNCH + 86_399_999)).toBe(0);
    expect(dayOf(LAUNCH + 86_400_000)).toBe(1);
    expect(dayOf(LAUNCH - 1)).toBe(0);
  });
});

describe('day selection', () => {
  it('gives the same three charts for the same day', () => {
    for (const day of [0, 1, 99, 12_345]) {
      expect(chartsForDay(bank, day)).toEqual(chartsForDay(bank, day));
      expect(chartsForDay(bank, day).map((c) => c.chart.kind)).toEqual(['line', 'bar', 'pie']);
    }
  });

  it('never repeats a chart within a cycle and uses the whole bank', () => {
    const sizes = [bank.line.length, bank.bar.length, bank.pie.length];
    sizes.forEach((n, k) => {
      for (const cycle of [0, 1, 50]) {
        const ids = Array.from({ length: n }, (_, i) => chartsForDay(bank, cycle * n + i)[k]?.chart.id);
        expect(new Set(ids).size).toBe(n);
      }
    });
  });

  it('keeps the order but changes the cut in the next cycle, so a chart never comes back early', () => {
    const n = bank.line.length;
    const cycle = (c: number) =>
      Array.from({ length: n }, (_, i) => chartsForDay(bank, c * n + i)[0]);
    expect(cycle(0).map((x) => x?.chart.id)).toEqual(cycle(1).map((x) => x?.chart.id));
    expect(cycle(0)[0]?.hidden).toHaveLength(10);
    expect(cycle(1)[0]?.hidden).toHaveLength(8);
  });

  it('refuses an empty bank', () => {
    expect(() => chartsForDay({ ...bank, pie: [] }, 3)).toThrow('pie bank is empty');
  });
});

describe('toPublic', () => {
  it('carries no hidden value in any field', () => {
    for (const { chart, hidden } of chartsForDay(bank, 4)) {
      const marked = {
        ...chart,
        tags: hidden.map((i) => `v=${chart.values[i]}`),
        sourceUrl: `https://example.com/?v=${hidden.map((i) => chart.values[i]).join(',')}`,
        extra: chart.values,
      };
      const shown = toPublic(marked, hidden);
      for (const i of hidden) {
        expect(shown.values[i]).toBeNull();
        expect(JSON.stringify(shown)).not.toContain(String(chart.values[i]));
      }
      if (chart.kind === 'pie') expect(shown.values.every((v) => v === null)).toBe(true);
      else expect(shown.values.filter((v) => v !== null).length).toBeGreaterThan(0);
    }
  });

  it('gives the source link once revealed', () => {
    const c = chartsForDay(bank, 0)[0];
    if (!c) throw new Error('no chart');
    expect(toPublic(c.chart, c.hidden, true).sourceUrl).toBe(c.chart.sourceUrl);
  });
});

describe('cleanAnswer', () => {
  const [line, , pie] = chartsForDay(bank, 0);
  if (!line || !pie) throw new Error('no charts');
  const fill = (x: unknown) => line.hidden.map(() => x);

  it('refuses bad answers', () => {
    for (const bad of [null, 'x', [], fill(NaN), fill(Infinity), fill('5'), [...fill(1), 1]]) {
      expect(cleanAnswer(line.chart, line.hidden, bad)).toBeNull();
    }
    expect(cleanAnswer(pie.chart, pie.hidden, [0, 0, 0, 0])).toBeNull();
  });

  it('clamps to the range and normalises pie shares', () => {
    expect(cleanAnswer(line.chart, line.hidden, fill(1e9))).toEqual(fill(100));
    expect(cleanAnswer(line.chart, line.hidden, fill(-5))).toEqual(fill(0));
    expect(cleanAnswer(pie.chart, pie.hidden, [1, 1, 1, 1])).toEqual([25, 25, 25, 25]);
  });
});
