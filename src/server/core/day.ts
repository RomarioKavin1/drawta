import type { Chart, BarChart, LineChart, PieChart, PublicChart } from '../../shared/types';
import { hiddenIndexes } from '../../shared/scoring';

export type Bank = {
  line: readonly LineChart[];
  bar: readonly BarChart[];
  pie: readonly PieChart[];
  /** Days that keep fixed charts (line, bar, pie ids), e.g. days posted before the bank changed. */
  pinned?: Readonly<Record<number, readonly [string, string, string]>>;
};
export type DayChart = { chart: Chart; hidden: number[] };

const DAY_MS = 86_400_000;

/** UTC midnight of day 0. Changing this, or a bank's length or order, changes every day's charts. */
/**
 * Run 2 started on 3 Dec 2026, replacing the first two posts. Days turn at 11:00 UTC, an hour before the
 * 12:00 UTC daily post, so the post made at noon is always the new day.
 */
export const LAUNCH = Date.UTC(2026, 11, 3, 11);
/** Bumped when the day count restarts. Posts and saved data from another run are retired. */
export const RUN = 2;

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
  // One fixed order, gone round again and again: a chart comes back exactly once every charts.length days,
  // never sooner. Each time round it hides a different part.
  const cycle = Math.floor(day / charts.length);
  const order = shuffledIndexes(charts.length, `${kind}:0`);
  const chart = charts[order[day % charts.length] ?? 0];
  if (!chart) throw new Error(`The ${kind} bank has a gap`);
  return { chart, hidden: hiddenIndexes(chart, cycle) };
};

const pinned = (charts: readonly Chart[], id: string): DayChart => {
  const chart = charts.find((c) => c.id === id);
  if (!chart) throw new Error(`Pinned chart ${id} is not in the bank`);
  return { chart, hidden: hiddenIndexes(chart, 0) };
};

/** Charts that belong to a pinned day never come up again on a shuffled day. */
const unpinned = (bank: Bank, charts: readonly Chart[]): readonly Chart[] => {
  const ids = new Set(Object.values(bank.pinned ?? {}).flat());
  return ids.size === 0 ? charts : charts.filter((c) => !ids.has(c.id));
};

/** The three charts of a day, in ROUNDS order. Pure: same bank and day, same charts. */
export const chartsForDay = (bank: Bank, day: number): DayChart[] => {
  const pin = bank.pinned?.[day];
  if (pin) return [pinned(bank.line, pin[0]), pinned(bank.bar, pin[1]), pinned(bank.pie, pin[2])];
  // Count shuffled days only, so every unpinned chart gets a day before any comes back.
  const n = day - Object.keys(bank.pinned ?? {}).filter((d) => Number(d) < day).length;
  return [
    pick(unpinned(bank, bank.line), 'line', n),
    pick(unpinned(bank, bank.bar), 'bar', n),
    pick(unpinned(bank, bank.pie), 'pie', n),
  ];
};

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

/** Reddit allows 300; shorter reads better in a feed. */
export const TITLE_MAX = 120;

/** The subject of a chart title: the part before the colon, without a trailing year. */
export const topicOf = (title: string): string =>
  ((title.split(':')[0] ?? '').split(',')[0] ?? '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+(in|since|from|by month in)\s+(19|20)\d\d\b.*$/, '')
    .replace(/\s+(given to babies|per year|by month|by season)\b.*$/, '')
    .replace(/\s*\b(19|20)\d\d$/, '')
    .trim();

/**
 * The daily post title, built from chart titles only (never values), e.g.
 * "drawta Day 4: finish the charts on Norway, Central Europe and Peru".
 * Falls back to the plain title when a topic is missing or the result is too long.
 */
export const titleForDay = (bank: Bank, day: number): string => {
  const plain = `drawta Day ${day}: three charts to finish`;
  const topics = chartsForDay(bank, day).map(({ chart }) => topicOf(chart.title));
  const [a, b, c] = topics;
  // No digits at all, so no number (hidden or not) can ever be in the title.
  if (!a || !b || !c || new Set(topics).size < topics.length || /\d/.test(topics.join(''))) {
    return plain;
  }
  const title = `drawta Day ${day}: finish the charts on ${a}, ${b} and ${c}`;
  return title.length <= TITLE_MAX ? title : plain;
};
