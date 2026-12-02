import type { BarChart, Chart, ChartKind, LineChart, PieChart } from './types';
import { MAX_SCORE } from './types';

const mean = (a: readonly number[]): number => a.reduce((s, x) => s + x, 0) / a.length;
const span = (a: readonly number[]): number => Math.max(...a) - Math.min(...a);

const correlation = (a: readonly number[], b: readonly number[]): number => {
  const ma = mean(a);
  const mb = mean(b);
  let ab = 0;
  let aa = 0;
  let bb = 0;
  a.forEach((x, i) => {
    const dx = x - ma;
    const dy = (b[i] ?? 0) - mb;
    ab += dx * dy;
    aa += dx * dx;
    bb += dy * dy;
  });
  return aa < 1e-12 || bb < 1e-12 ? 0 : ab / Math.sqrt(aa * bb);
};

/** 0..1. 40% where the line sits, 35% shape, 25% swing. `range` is the span of the full series. */
export const lineQuality = (answer: readonly number[], truth: readonly number[], range: number): number => {
  const rmse = Math.sqrt(mean(answer.map((x, i) => (x - (truth[i] ?? 0)) ** 2)));
  const where = Math.exp(-rmse / (0.3 * (range || 1)));
  const shape = Math.max(0, correlation(answer, truth));
  const a = span(answer);
  const t = span(truth);
  const swing = a < 1e-12 || t < 1e-12 ? 0 : Math.min(a, t) / Math.max(a, t);
  return 0.4 * where + 0.35 * shape + 0.25 * swing;
};

/** 0..1. Loses everything once total error reaches 60% of the truth. */
export const totalErrorQuality = (answer: readonly number[], truth: readonly number[]): number => {
  const total = truth.reduce((s, x) => s + Math.abs(x), 0);
  if (total < 1e-12) return 0;
  const err = answer.reduce((s, x, i) => s + Math.abs(x - (truth[i] ?? 0)), 0);
  return Math.max(0, 1 - err / total / 0.6);
};

/** Indexes the player has to fill in. `variant` picks a cut or hidden set; it wraps around. */
export const hiddenIndexes = (chart: Chart, variant: number): number[] => {
  switch (chart.kind) {
    case 'line': {
      const cut = chart.cuts[variant % chart.cuts.length] ?? Math.floor(chart.values.length / 2);
      return chart.values.map((_, i) => i).slice(cut);
    }
    case 'bar':
      return [...(chart.hiddenSets[variant % chart.hiddenSets.length] ?? [])].sort((a, b) => a - b);
    case 'pie':
      return chart.values.map((_, i) => i);
  }
};

export const hiddenTruth = (chart: Chart, hidden: readonly number[]): number[] =>
  hidden.map((i) => chart.values[i] ?? 0);

/** Quality 0..1 of an answer, before scaling to the round's maximum. */
export const quality = (chart: Chart, hidden: readonly number[], answer: readonly number[]): number => {
  const truth = hiddenTruth(chart, hidden);
  if (answer.length !== truth.length || answer.some((x) => !Number.isFinite(x))) return 0;
  return chart.kind === 'line'
    ? lineQuality(answer, truth, span(chart.values))
    : totalErrorQuality(answer, truth);
};

export const score = (chart: Chart, hidden: readonly number[], answer: readonly number[]): number =>
  Math.round(MAX_SCORE[chart.kind] * quality(chart, hidden, answer));

/** Best quality (0..1) a lazy player gets. The bank validator rejects charts above 0.3. */
export const lazyQuality = (chart: Chart, hidden: readonly number[]): number => {
  const n = hidden.length;
  const visible = chart.values.filter((_, i) => !hidden.includes(i));
  const fill = (x: number): number[] => hidden.map(() => x);
  const guesses: number[][] = [];
  if (chart.kind === 'pie') {
    guesses.push(fill(100 / n));
  } else {
    const last = visible[visible.length - 1] ?? 0;
    guesses.push(fill(last), fill(mean(visible)));
    const back = visible[Math.max(0, visible.length - 6)] ?? last;
    const step = (last - back) / Math.min(5, Math.max(1, visible.length - 1));
    guesses.push(hidden.map((_, i) => last + step * (i + 1)));
  }
  return Math.max(...guesses.map((g) => quality(chart, hidden, g)));
};

export type { BarChart, ChartKind, LineChart, PieChart };
