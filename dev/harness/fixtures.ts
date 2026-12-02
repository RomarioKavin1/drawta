/** FIXTURES: made-up numbers for the harness only. Never ship these in the bank. */
import type { BarChart, LineChart, PieChart } from '../../src/shared/types';

const base = {
  unit: 'made-up units',
  source: 'Harness fixture, invented data',
  sourceUrl: 'https://example.com/fixture',
  license: 'none',
  tags: ['fixture'],
};

export const line: LineChart = {
  ...base,
  id: 'fixture-line',
  kind: 'line',
  title: 'FIXTURE: invented line, 2000 to 2023',
  labels: Array.from({ length: 24 }, (_, i) => String(2000 + i)),
  values: [12, 14, 13, 16, 18, 17, 20, 22, 21, 19, 23, 25, 30, 38, 44, 41, 33, 22, 15, 18, 26, 35, 39, 36],
  cuts: [12],
  yMin: 0,
  yMax: 60,
};

export const bar: BarChart = {
  ...base,
  id: 'fixture-bar',
  kind: 'bar',
  title: 'FIXTURE: invented bars for twelve places',
  labels: [
    'Alphaland', 'Betaville', 'Gammaton', 'Deltaport', 'Epsilon Republic', 'Zeta',
    'Etania', 'Thetaburg', 'Iotia', 'Kappa Islands', 'Lambdaland', 'Muland',
  ],
  values: [42, 18, 30, -6, 55, 12, 25, 61, 9, 33, 48, 20],
  hiddenSets: [[1, 3, 4, 7, 8, 10]],
  yMin: -20,
  yMax: 80,
};

export const pie: PieChart = {
  ...base,
  id: 'fixture-pie',
  kind: 'pie',
  title: 'FIXTURE: invented shares of five things',
  labels: ['First thing', 'Second thing', 'Third thing', 'Fourth thing', 'Fifth thing'],
  values: [46.5, 24, 15.5, 9, 5],
};

export const charts = [line, bar, pie];
