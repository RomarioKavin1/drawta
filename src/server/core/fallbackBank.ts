import type { Bank } from './day';

/**
 * PLACEHOLDER. Invented numbers, not real data. Used by the tests, and by bank.ts
 * until src/server/bank exists.
 */
const base = {
  unit: 'units',
  source: 'Placeholder data',
  sourceUrl: 'https://example.com/data',
  license: 'none',
  tags: ['placeholder'],
};
const years = Array.from({ length: 20 }, (_, i) => String(2000 + i));
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const round = (x: number): number => Math.round(x * 1000) / 1000;

export const fallbackBank: Bank = {
  line: [1, 2, 3].map((n) => ({
    ...base,
    kind: 'line',
    id: `placeholder-line-${n}`,
    title: `Placeholder line ${n}`,
    labels: years,
    values: years.map((_, i) => round(50 + 30 * Math.sin(i * 0.7 + n))),
    cuts: [10, 12],
    yMin: 0,
    yMax: 100,
  })),
  bar: [1, 2, 3].map((n) => ({
    ...base,
    kind: 'bar',
    id: `placeholder-bar-${n}`,
    title: `Placeholder bar ${n}`,
    labels: months,
    values: months.map((_, i) => round(40 + 25 * Math.cos(i * 0.9 + n))),
    hiddenSets: [
      [1, 3, 5, 7, 9, 11],
      [0, 2, 4, 6, 8, 10],
    ],
    yMin: 0,
    yMax: 100,
  })),
  pie: [1, 2, 3].map((n) => ({
    ...base,
    kind: 'pie',
    id: `placeholder-pie-${n}`,
    title: `Placeholder pie ${n}`,
    labels: ['A', 'B', 'C', 'D'],
    values: [40.517 + n, 29.483 - n, 18.125, 11.875],
  })),
};
