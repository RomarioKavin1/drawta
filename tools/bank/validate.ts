import { hiddenIndexes, lazyQuality } from '../../src/shared/scoring';
import type { Chart } from '../../src/shared/types';

export const MAX_LAZY = 0.3;
export const ALLOWED_TOPICS: readonly string[] = [
  'economy', 'trade', 'farming', 'fishing', 'land', 'population', 'emissions', 'weather', 'wikipedia',
  'names', 'parks', 'food', 'tech',
];
export const ALLOWED_LICENSES: readonly string[] = ['CC BY 4.0', 'CC0 1.0', 'Public domain (US federal)'];

/** Backstop for anything that slips past the topic list. Whole words only, so "Deadly" and "Wardrobe" differ. */
const BANNED =
  /\b(deaths?|dead|dying|mortality|killed|killings?|suicides?|murders?|homicides?|diseases?|cancers?|virus(es)?|covid(-19)?|pandemics?|epidemics?|hiv|aids|malaria|illness(es)?|wars?|conflicts?|battles?|military|army|weapons?|guns?|refugees?|terror\w*|elections?|votes?|voters?|president\w*|parliament\w*|religio\w*|church\w*|mosques?|christian\w*|christmas|easter|islam\w*|muslims?|jewish|judaism|hindu\w*|buddhis\w*|bible|quran|ramadan|hanukkah|diwali)\b/i;

const sum = (a: readonly number[]): number => a.reduce((s, x) => s + x, 0);

/** A multiple of 1, 2 or 5 times a power of ten that is at least 5% of the axis. */
export const isNice = (v: number, span: number): boolean => {
  if (v === 0) return true;
  const top = Math.ceil(Math.log10(span));
  for (let k = top; 10 ** k >= span / 100; k--) {
    for (const m of [1, 2, 5]) {
      const step = m * 10 ** k;
      if (step < span / 20) continue;
      const q = v / step;
      if (Math.abs(q - Math.round(q)) < 1e-9 * Math.max(1, Math.abs(q))) return true;
    }
  }
  return false;
};

const axisProblems = (values: readonly number[], yMin: number, yMax: number): string[] => {
  const out: string[] = [];
  const span = yMax - yMin;
  if (!Number.isFinite(yMin) || !Number.isFinite(yMax) || span <= 0) return ['bad axis'];
  const hi = Math.max(...values);
  const lo = Math.min(...values);
  if (!isNice(yMin, span) || !isNice(yMax, span)) out.push('axis not rounded');
  if (hi > yMax || lo < yMin) out.push('axis does not contain the values');
  else {
    if (yMax - hi < 0.05 * span) out.push('axis hugs the maximum');
    if (lo - yMin < 0.05 * span && !(yMin === 0 && lo >= 0)) out.push('axis hugs the minimum');
    if (hi - lo < 0.25 * span) out.push('axis too loose');
  }
  return out;
};

/** Problems with each variant: a cut, a hidden set, or the single pie variant. */
export const variantProblems = (chart: Chart, variant: number): string[] => {
  const out: string[] = [];
  const n = chart.values.length;
  if (chart.kind === 'line') {
    const cut = chart.cuts[variant] ?? NaN;
    if (!Number.isInteger(cut) || cut < 0.4 * n - 1e-9 || cut > 0.6 * n + 1e-9) return ['cut outside 40-60%'];
  }
  if (chart.kind === 'bar') {
    const set = chart.hiddenSets[variant] ?? [];
    const ok = set.length === 6 && new Set(set).size === 6 && set.every((i) => Number.isInteger(i) && i >= 0 && i < n);
    if (!ok) return ['hidden set is not 6 distinct bars'];
  }
  if (!(lazyQuality(chart, hiddenIndexes(chart, variant)) <= MAX_LAZY)) out.push('lazy answer scores too much');
  return out;
};

const variantCount = (chart: Chart): number =>
  chart.kind === 'line' ? chart.cuts.length : chart.kind === 'bar' ? chart.hiddenSets.length : 1;

/** True when the values only ever go up, or only ever go down. Such an order would give a pie away. */
export const inSizeOrder = (values: readonly number[]): boolean =>
  values.every((v, i) => i === 0 || v >= (values[i - 1] ?? v)) ||
  values.every((v, i) => i === 0 || v <= (values[i - 1] ?? v));

/** The client sees id, title, unit, source, url and tags before lock, so none may spell out a value. */
const statesAValue = (chart: Chart): boolean => {
  const text = [chart.id, chart.title, chart.unit, chart.source, chart.sourceUrl, ...chart.tags].join(' ');
  const numbers = new Set(text.match(/\d+(\.\d+)?/g) ?? []);
  return chart.values.some((v) => {
    const s = String(Math.abs(v));
    return s.replace('.', '').length >= 3 && numbers.has(s);
  });
};

/** Problems that no choice of variant can fix. */
export const chartProblems = (chart: Chart): string[] => {
  const out: string[] = [];
  const { values, labels } = chart;
  const n = values.length;
  if (chart.id.trim() === '') out.push('no id');
  if (chart.title.trim() === '' || chart.title.length > 60) out.push('title length');
  if (chart.unit.trim() === '') out.push('no unit');
  if (chart.source.trim() === '') out.push('no source');
  if (!/^https:\/\//.test(chart.sourceUrl)) out.push('no source url');
  if (!ALLOWED_LICENSES.includes(chart.license)) out.push('license not allowed');
  if (labels.length !== n || labels.some((l) => l.trim() === '')) out.push('labels do not match values');
  if (values.some((v) => typeof v !== 'number' || !Number.isFinite(v))) return [...out, 'missing or non-finite values'];
  if (!ALLOWED_TOPICS.includes(chart.tags[0] ?? '')) out.push('topic not allowed');
  if ([chart.title, chart.unit, ...labels, ...chart.tags].some((s) => BANNED.test(s))) out.push('banned topic');
  if (statesAValue(chart)) out.push('text states a value');
  switch (chart.kind) {
    case 'line':
      if (n < 20) out.push('fewer than 20 points');
      else out.push(...axisProblems(values, chart.yMin, chart.yMax));
      break;
    case 'bar':
      if (n !== 12) out.push('not 12 bars');
      else out.push(...axisProblems(values, chart.yMin, chart.yMax));
      if (new Set(labels).size !== n) out.push('duplicate labels');
      break;
    case 'pie':
      if (n < 4 || n > 6) out.push('not 4-6 slices');
      if (values.some((v) => v < 0)) out.push('negative slice');
      if (Math.abs(sum(values) - 100) > 0.2) out.push('does not sum to 100');
      if (Math.max(...values) < 35) out.push('largest slice under 35%');
      if (new Set(labels).size !== n) out.push('duplicate labels');
      if (inSizeOrder(values)) out.push('slices in size order');
      break;
  }
  return out;
};

/** Every problem with a finished chart, over all the variants it lists. Empty means it may ship. */
export const validate = (chart: Chart): string[] => {
  const problems = chartProblems(chart);
  if (problems.length > 0) return problems;
  const count = variantCount(chart);
  if (count === 0) return ['no variants'];
  return [...new Set(Array.from({ length: count }, (_, v) => variantProblems(chart, v)).flat())];
};

/** Drops failing variants. The chart is null when it is broken or nothing is left. */
export const prune = (chart: Chart): { chart: Chart | null; problems: string[]; dropped: number } => {
  const problems = chartProblems(chart);
  if (problems.length > 0) return { chart: null, problems, dropped: 0 };
  const good: number[] = [];
  const bad: string[] = [];
  const count = variantCount(chart);
  for (let v = 0; v < count; v++) {
    const p = variantProblems(chart, v);
    if (p.length === 0) good.push(v);
    else bad.push(...p);
  }
  const dropped = count - good.length;
  if (good.length === 0) return { chart: null, problems: [...new Set(count === 0 ? ['no variants'] : bad)], dropped };
  const keep = <T>(a: readonly T[]): T[] => a.filter((_, i) => good.includes(i));
  switch (chart.kind) {
    case 'line':
      return { chart: { ...chart, cuts: keep(chart.cuts) }, problems: [], dropped };
    case 'bar':
      return { chart: { ...chart, hiddenSets: keep(chart.hiddenSets) }, problems: [], dropped };
    case 'pie':
      return { chart, problems: [], dropped };
  }
};

export const duplicateIds = (charts: readonly Chart[]): string[] => {
  const seen = new Set<string>();
  return charts.map((c) => c.id).filter((id) => seen.size === seen.add(id).size);
};
