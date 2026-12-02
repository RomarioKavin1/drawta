import type { Chart, BarChart, LineChart, PieChart, PublicChart } from '../../shared/types';
import { hiddenIndexes } from '../../shared/scoring';

export type Bank = {
  line: readonly LineChart[];
  bar: readonly BarChart[];
  pie: readonly PieChart[];
};
export type DayChart = { chart: Chart; hidden: number[] };

const DAY_MS = 86_400_000;

/** UTC midnight of day 0. Changing this, or a bank's length or order, changes every day's charts. */
export const LAUNCH = Date.UTC(2026, 11, 2);

/** Whole UTC days since LAUNCH, never negative. */
export const dayOf = (now: number): number => Math.max(0, Math.floor((now - LAUNCH) / DAY_MS));

/** FNV-1a, so a text seed becomes a 32-bit number. */
const hash = (text: string): number => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** mulberry32: small seeded random numbers in [0, 1). */
const random = (seed: number) => (): number => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Indexes 0..n-1 in a seeded random order. */
const shuffledIndexes = (n: number, seed: string): number[] => {
  const next = random(hash(seed));
  const keyed = Array.from({ length: n }, (_, i) => ({ i, k: next() }));
  return keyed.sort((a, b) => a.k - b.k || a.i - b.i).map((x) => x.i);
};

const pick = (charts: readonly Chart[], kind: string, day: number): DayChart => {
  if (charts.length === 0) throw new Error(`The ${kind} bank is empty`);
  const cycle = Math.floor(day / charts.length);
  const order = shuffledIndexes(charts.length, `${kind}:${cycle}`);
  const chart = charts[order[day % charts.length] ?? 0];
  if (!chart) throw new Error(`The ${kind} bank has a gap`);
  return { chart, hidden: hiddenIndexes(chart, cycle) };
};

/** The three charts of a day, in ROUNDS order. Pure: same bank and day, same charts. */
export const chartsForDay = (bank: Bank, day: number): DayChart[] => [
  pick(bank.line, 'line', day),
  pick(bank.bar, 'bar', day),
  pick(bank.pie, 'pie', day),
];

/** The range an answer is clamped to. */
export const rangeOf = (chart: Chart): { yMin: number; yMax: number } =>
  chart.kind === 'pie' ? { yMin: 0, yMax: 100 } : { yMin: chart.yMin, yMax: chart.yMax };

/**
 * What the client may see. Built field by field so nothing new leaks by default.
 * sourceUrl (the real data may be one click away) and tags stay back until `revealed`.
 */
export const toPublic = (
  chart: Chart,
  hidden: readonly number[],
  revealed = false
): PublicChart => ({
  id: chart.id,
  kind: chart.kind,
  title: chart.title,
  unit: chart.unit,
  source: chart.source,
  sourceUrl: revealed ? chart.sourceUrl : '',
  license: chart.license,
  tags: revealed ? [...chart.tags] : [],
  labels: [...chart.labels],
  values: chart.values.map((v, i) => (chart.kind === 'pie' || hidden.includes(i) ? null : v)),
  hidden: [...hidden],
  ...rangeOf(chart),
});

/** The answer clamped to the chart's range (pie shares sum to 100), or null if it is unusable. */
export const cleanAnswer = (
  chart: Chart,
  hidden: readonly number[],
  answer: unknown
): number[] | null => {
  if (!Array.isArray(answer) || answer.length !== hidden.length) return null;
  const { yMin, yMax } = rangeOf(chart);
  const out: number[] = [];
  for (const x of answer) {
    if (typeof x !== 'number' || !Number.isFinite(x)) return null;
    out.push(Math.min(yMax, Math.max(yMin, x)));
  }
  if (chart.kind !== 'pie') return out;
  const sum = out.reduce((s, x) => s + x, 0);
  return sum > 0 ? out.map((x) => (x * 100) / sum) : null;
};
