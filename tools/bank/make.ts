/** Turns raw numbers into charts: rounding, scaling, axes, cuts and hidden sets. All seeded, so builds repeat. */
import { lazyQuality } from '../../src/shared/scoring';
import type { BarChart, LineChart, PieChart } from '../../src/shared/types';
import { inSizeOrder, MAX_LAZY } from './validate';

export type Rng = () => number;

export const rngFor = (key: string): Rng => {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const shuffled = <T>(items: readonly T[], key: string): T[] => {
  const rng = rngFor(key);
  return items
    .map((x) => ({ x, r: rng() }))
    .sort((a, b) => a.r - b.r)
    .map(({ x }) => x);
};

/** Meta shared by all kinds; `entity` (country, place, group) and `series` drive the caps in build.ts. */
export type Meta = {
  id: string;
  title: string;
  unit: string;
  source: string;
  sourceUrl: string;
  license: string;
  tags: string[];
};

const trim = (v: number): number => Number(v.toPrecision(12));

/** Three significant digits relative to the biggest value. */
export const roundAll = (values: readonly number[]): number[] => {
  const top = Math.max(...values.map(Math.abs));
  const digits = top > 0 ? Math.max(0, 2 - Math.floor(Math.log10(top))) : 0;
  return values.map((v) => trim(Number(v.toFixed(Math.min(digits, 6)))) + 0);
};

/** Big counts become thousands, millions or billions. */
export const scaleCounts = (values: readonly number[], unit: string): { values: number[]; unit: string } => {
  const top = Math.max(...values.map(Math.abs));
  const [div, word] =
    top >= 2e9 ? [1e9, 'billion '] : top >= 2e6 ? [1e6, 'million '] : top >= 1e4 ? [1e3, 'thousand '] : [1, ''];
  return { values: values.map((v) => v / div), unit: word + unit };
};

/**
 * A rounded axis with a random amount of headroom, so the top of the axis says little about the top of the data.
 */
export const niceAxis = (values: readonly number[], key: string, fromZero: boolean): { yMin: number; yMax: number } => {
  const rng = rngFor(`axis:${key}`);
  const hi = Math.max(...values);
  const lo = Math.min(...values);
  const base = lo >= 0 && (fromZero || lo < 0.45 * hi) ? 0 : lo;
  const range = hi - base || Math.abs(hi) || 1;
  const raw = range / 3.5;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = pow * (raw / pow >= 5 ? 5 : raw / pow >= 2 ? 2 : 1);
  const yMax = Math.ceil((hi + range * (0.12 + 0.3 * rng())) / step) * step;
  const below = Math.floor((lo - range * (0.12 + 0.3 * rng())) / step) * step;
  const yMin = base === 0 ? 0 : lo >= 0 ? Math.max(0, below) : below;
  return { yMin: trim(yMin) + 0, yMax: trim(yMax) };
};

const MAX_VARIANTS = 5;

const spread = <T>(items: readonly T[], n: number): T[] =>
  items.length <= n
    ? [...items]
    : Array.from({ length: n }, (_, i) => items[Math.round((i * (items.length - 1)) / (n - 1))]).filter(
        (x) => x !== undefined
      );

export const makeLine = (meta: Meta, labels: string[], raw: number[]): LineChart => {
  const values = roundAll(raw);
  const n = values.length;
  const chart: LineChart = { ...meta, kind: 'line', labels, values, cuts: [], ...niceAxis(values, meta.id, false) };
  const all: number[] = [];
  for (let c = Math.ceil(0.4 * n - 1e-9); c <= Math.floor(0.6 * n + 1e-9); c++) all.push(c);
  const passing = all.filter((c) => lazyQuality(chart, values.map((_, i) => i).slice(c)) <= MAX_LAZY);
  // With nothing passing, list a cut anyway: the validator records why the chart is rejected.
  return { ...chart, cuts: passing.length > 0 ? spread(passing, MAX_VARIANTS) : all.slice(0, 1) };
};

const sixOf12: number[][] = [];
for (let m = 0; m < 4096; m++) {
  const set = Array.from({ length: 12 }, (_, i) => i).filter((i) => (m >> i) & 1);
  if (set.length === 6) sixOf12.push(set);
}

export const makeBar = (meta: Meta, labels: string[], raw: number[]): BarChart => {
  const values = roundAll(raw);
  const chart: BarChart = { ...meta, kind: 'bar', labels, values, hiddenSets: [], ...niceAxis(values, meta.id, true) };
  const total = values.reduce((s, v) => s + Math.abs(v), 0);
  const order = shuffled(sixOf12, `sets:${meta.id}`);
  const picked: number[][] = [];
  for (const set of order) {
    if (picked.length === MAX_VARIANTS) break;
    const share = set.reduce((s, i) => s + Math.abs(values[i] ?? 0), 0) / total;
    if (share < 0.3 || share > 0.7) continue;
    if (picked.some((p) => p.filter((i) => set.includes(i)).length > 4)) continue;
    if (lazyQuality(chart, set) <= MAX_LAZY) picked.push(set);
  }
  return { ...chart, hiddenSets: picked.length > 0 ? picked : order.slice(0, 1) };
};

/** Shares to one decimal that sum to exactly 100 (largest remainder). */
export const toShares = (raw: readonly number[]): number[] => {
  const total = raw.reduce((s, x) => s + x, 0);
  const tenths = raw.map((v) => (v / total) * 1000);
  const floors = tenths.map(Math.floor);
  let left = 1000 - floors.reduce((s, x) => s + x, 0);
  const byRemainder = tenths.map((v, i) => ({ i, r: v - Math.floor(v) })).sort((a, b) => b.r - a.r);
  for (const { i } of byRemainder) {
    if (left <= 0) break;
    floors[i] = (floors[i] ?? 0) + 1;
    left--;
  }
  return floors.map((v) => v / 10);
};

export type Slice = { label: string; value: number };

/**
 * Slices under 1% cannot be dragged, so they join `other` when there is one.
 * Slices are alphabetical, or shuffled by id when alphabetical happens to be size order.
 */
export const makePie = (meta: Meta, slices: Slice[], other: string | null): PieChart => {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const small = other === null ? [] : slices.filter((s) => s.label !== other && s.value / total < 0.01);
  const merged = slices
    .filter((s) => !small.includes(s))
    .map((s) => (s.label === other ? { ...s, value: s.value + small.reduce((a, x) => a + x.value, 0) } : s))
    .sort((a, b) => (a.label < b.label ? -1 : 1));
  const shares = toShares(merged.map((s) => s.value));
  let rows = merged.map((s, i) => ({ label: s.label, share: shares[i] ?? NaN }));
  for (let t = 0; t < 50 && inSizeOrder(rows.map((r) => r.share)); t++) rows = shuffled(rows, `${meta.id}:${t}`);
  return { ...meta, kind: 'pie', labels: rows.map((r) => r.label), values: rows.map((r) => r.share) };
};
