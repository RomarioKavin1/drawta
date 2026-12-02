import { describe, expect, it } from 'vitest';
import type { BarChart, LineChart, PieChart } from '../../src/shared/types';
import { barCharts, lineCharts, pieCharts } from '../../src/server/bank';
import { makeBar, makeLine, makePie, niceAxis, toShares } from './make';
import { duplicateIds, inSizeOrder, isNice, prune, validate } from './validate';

const meta = {
  id: 'x', title: 'Norway: net migration', unit: 'people', source: 'World Bank, CC BY 4.0',
  sourceUrl: 'https://example.org/', license: 'CC BY 4.0', tags: ['population', 'norway'],
};
const line: LineChart = {
  ...meta, kind: 'line', labels: Array.from({ length: 20 }, (_, i) => String(i)),
  values: [5, 5, 6, 5, 6, 5, 5, 6, 5, 6, 5, 6, 9, 20, 34, 22, 10, 6, 5, 5], cuts: [10, 11], yMin: 0, yMax: 40,
};
const bar: BarChart = {
  ...meta, kind: 'bar', labels: Array.from({ length: 12 }, (_, i) => `b${i}`),
  values: [10, 9, 11, 10, 12, 10, 4, 30, 2, 40, 3, 25], hiddenSets: [[6, 7, 8, 9, 10, 11]], yMin: 0, yMax: 50,
};
const pie: PieChart = { ...meta, kind: 'pie', labels: ['a', 'b', 'c', 'd'], values: [8, 70, 2, 20] };

describe('validate', () => {
  it.each([line, bar, pie])('accepts a good chart: $kind', (c) => {
    expect(validate(c)).toEqual([]);
  });
  it('checks line length, cuts and missing values', () => {
    expect(validate({ ...line, labels: line.labels.slice(1), values: line.values.slice(1) })).toContain('fewer than 20 points');
    expect(validate({ ...line, cuts: [10, 14] })).toContain('cut outside 40-60%');
    expect(validate({ ...line, cuts: [] })).toContain('no variants');
    expect(validate({ ...line, values: line.values.with(3, NaN) })).toContain('missing or non-finite values');
  });
  it('checks every listed variant for lazy answers', () => {
    const tame = { ...bar, values: [10, 9, 11, 10, 12, 10, 9, 11, 10, 12, 10, 14], yMax: 20 };
    expect(validate(tame)).toContain('lazy answer scores too much');
  });
  it('checks bars', () => {
    expect(validate({ ...bar, labels: bar.labels.slice(1), values: bar.values.slice(1) })).toContain('not 12 bars');
    expect(validate({ ...bar, hiddenSets: [[6, 7, 8, 9, 10]] })).toContain('hidden set is not 6 distinct bars');
    expect(validate({ ...bar, hiddenSets: [[6, 6, 8, 9, 10, 11]] })).toContain('hidden set is not 6 distinct bars');
  });
  it('checks pies', () => {
    expect(validate({ ...pie, values: [8, 69, 2, 20] })).toContain('does not sum to 100');
    expect(validate({ ...pie, values: [30, 34, 26, 10] })).toContain('largest slice under 35%');
    expect(validate({ ...pie, labels: ['a', 'b', 'c'], values: [10, 70, 20] })).toContain('not 4-6 slices');
  });
  it('rejects pies in size order, either way', () => {
    expect(validate({ ...pie, values: [70, 20, 8, 2] })).toContain('slices in size order');
    expect(validate({ ...pie, values: [2, 8, 20, 70] })).toContain('slices in size order');
    expect(validate({ ...pie, values: [2, 8, 8, 82] })).toContain('slices in size order');
  });
  it('checks the axis', () => {
    expect(validate({ ...line, yMax: 34.5 })).toContain('axis hugs the maximum');
    expect(validate({ ...line, yMax: 30 })).toContain('axis does not contain the values');
    expect(validate({ ...line, yMax: 37.31 })).toContain('axis not rounded');
    expect(validate({ ...line, yMax: 400 })).toContain('axis too loose');
    expect(validate({ ...line, yMin: 5 })).toContain('axis hugs the minimum');
  });
  it('checks text fields', () => {
    expect(validate({ ...pie, title: 'x'.repeat(61) })).toContain('title length');
    expect(validate({ ...pie, source: ' ' })).toContain('no source');
    expect(validate({ ...pie, license: '' })).toContain('license not allowed');
    expect(validate({ ...pie, tags: ['sports'] })).toContain('topic not allowed');
    expect(validate({ ...pie, title: 'Norway: deaths per year' })).toContain('banned topic');
    expect(validate({ ...pie, labels: ['a', 'War', 'c', 'd'] })).toContain('banned topic');
    expect(validate({ ...line, values: line.values.with(14, 34.2), title: 'Norway: peak of 34.2' })).toContain('text states a value');
  });
  it('prunes only the failing variants', () => {
    const { chart, dropped } = prune({ ...line, cuts: [10, 18, 11] });
    expect(chart).toMatchObject({ cuts: [10, 11] });
    expect(dropped).toBe(1);
    expect(prune({ ...line, cuts: [18] }).chart).toBeNull();
  });
  it('finds duplicate ids', () => {
    expect(duplicateIds([line, { ...bar, id: 'y' }, pie])).toEqual(['x']);
  });
});

describe('make', () => {
  it('rounds shares to exactly 100', () => {
    expect(toShares([1, 1, 1]).reduce((s, x) => s + x * 10, 0)).toBe(1000);
  });
  it('makes rounded axes that hold the values', () => {
    for (let i = 0; i < 200; i++) {
      const values = Array.from({ length: 20 }, (_, j) => Math.sin(i * 31 + j) * 10 ** ((i % 7) - 2) * (1 + (i % 3)));
      const { yMin, yMax } = niceAxis(values, `k${i}`, false);
      expect(yMin).toBeLessThan(Math.min(...values));
      expect(yMax).toBeGreaterThan(Math.max(...values));
      expect(isNice(yMin, yMax - yMin) && isNice(yMax, yMax - yMin)).toBe(true);
    }
  });
  it('never leaves a pie in size order and repeats itself', () => {
    const slices = [{ label: 'a', value: 70 }, { label: 'b', value: 20 }, { label: 'c', value: 8 }, { label: 'd', value: 2 }];
    const p = makePie(meta, slices, null);
    expect(inSizeOrder(p.values)).toBe(false);
    expect(makePie(meta, [...slices].reverse(), null)).toEqual(p);
  });
  it('builds lines and bars that keep their data', () => {
    expect(makeLine(meta, line.labels, line.values).values).toEqual(line.values);
    expect(makeBar(meta, bar.labels, bar.values)).toMatchObject({ values: bar.values });
  });
});

describe('the bank', () => {
  const all = [...lineCharts, ...barCharts, ...pieCharts];
  it.each([['line', lineCharts], ['bar', barCharts], ['pie', pieCharts]] as const)('has at least 60 of %s, sorted by id', (_, charts) => {
    expect(charts.length).toBeGreaterThanOrEqual(60);
    const ids = charts.map((c) => c.id);
    expect(ids).toEqual([...ids].sort());
  });
  it('passes the validator for every chart and variant', () => {
    expect(all.flatMap((c) => validate(c).map((p) => `${c.id}: ${p}`))).toEqual([]);
    expect(duplicateIds(all)).toEqual([]);
  });
});
