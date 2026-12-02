import { describe, expect, it } from 'vitest';
import { hiddenIndexes, hiddenTruth, lazyQuality, quality, score } from './scoring';
import type { BarChart, LineChart, PieChart } from './types';

const base = { id: 'x', title: 't', unit: 'u', source: 's', sourceUrl: '', license: 'CC0', tags: [] };
const line: LineChart = {
  ...base, kind: 'line', labels: Array.from({ length: 20 }, (_, i) => String(i)),
  values: [5, 5, 6, 5, 6, 5, 5, 6, 5, 6, 5, 6, 9, 20, 34, 22, 10, 6, 5, 5],
  cuts: [10, 11], yMin: 0, yMax: 40,
};
const bar: BarChart = {
  ...base, kind: 'bar', labels: Array.from({ length: 12 }, (_, i) => String(i)),
  values: [10, 9, 11, 10, 12, 10, 4, 30, 2, 40, 3, 25], hiddenSets: [[6, 7, 8, 9, 10, 11]], yMin: 0, yMax: 50,
};
const pie: PieChart = { ...base, kind: 'pie', labels: ['a', 'b', 'c', 'd'], values: [70, 20, 8, 2] };

describe('scoring', () => {
  it.each([line, bar, pie])('gives full marks for the truth: $kind', (c) => {
    const h = hiddenIndexes(c, 0);
    expect(quality(c, h, hiddenTruth(c, h))).toBeCloseTo(1, 6);
  });
  it('scales to the round maximum', () => {
    const h = hiddenIndexes(pie, 0);
    expect(score(pie, h, hiddenTruth(pie, h))).toBe(30);
  });
  it.each([line, bar, pie])('keeps lazy answers at or below 30%: $kind', (c) => {
    expect(lazyQuality(c, hiddenIndexes(c, 0))).toBeLessThanOrEqual(0.3);
  });
  it('rejects malformed answers', () => {
    const h = hiddenIndexes(bar, 0);
    expect(quality(bar, h, [1, 2])).toBe(0);
    expect(quality(bar, h, [NaN, 1, 1, 1, 1, 1])).toBe(0);
  });
  it('variant wraps around the cuts', () => {
    expect(hiddenIndexes(line, 0)).toHaveLength(10);
    expect(hiddenIndexes(line, 1)).toHaveLength(9);
    expect(hiddenIndexes(line, 2)).toHaveLength(10);
  });
});
