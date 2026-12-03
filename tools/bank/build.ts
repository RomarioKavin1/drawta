/** Rebuilds src/server/bank/*.json and LICENCES.md from cached source data. Fetches only what is not cached. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Chart, ChartKind } from '../../src/shared/types';
import { KEPT } from './indicators';
import { licencesMarkdown } from './licences';
import { shuffled } from './make';
import { noaaCandidates } from './noaa';
import { npsCandidates } from './nps';
import { ssaCandidates } from './ssa';
import { duplicateIds, prune, validate } from './validate';
import { wikimediaCandidates } from './wikimedia';
import { checkLicense, worldBankCandidates } from './worldbank';
import { niche } from './fun';
import { surveyCandidates } from './surveys';
import { PINNED as PINS, POSTED_THROUGH } from '../../src/server/core/pins';

/** Charts that posted days are pinned to: always kept, whatever the caps say. */
const PINNED = new Set(Object.values(PINS).flat());

export type Candidate = {
  source: 'worldbank' | 'noaa' | 'wikimedia' | 'ssa' | 'nps' | 'surveys';
  /** Charts of one series look alike, so each series is capped. */
  series: string;
  /** Country, city, group or article. */
  entity: string;
  chart: Chart;
};

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, '../../src/server/bank');
const ENTITY_CAP: Record<ChartKind, number> = { line: 2, bar: 8, pie: 2 };
/** Default cap per series, then exceptions. */
const SERIES_CAP: Record<ChartKind, number> = { line: 6, bar: 5, pie: 16 };
const SERIES_CAPS: Readonly<Record<string, number>> = {
  'noaa-temp-month': 8,
  'noaa-rain-month': 14,
  'noaa-rain-year': 8,
  'noaa-snow-year': 8,
  'noaa-rain-bars': 14,
  'noaa-snow-bars': 8,
  'noaa-city-bars': 3,
  'wiki-line': 100,
  'wiki-month-bars': 60,
  'wiki-theme-bars': 60,
  'wiki-pie': 70,
  'wb-pie-age': 18,
  'wb-line-SM.POP.NETM': 10,
  'nps-month-line': 20,
  'nps-year-line': 10,
  'nps-month-bars': 12,
  'nps-park-bars': 12,
  'ssa-line-girls': 40,
  'ssa-line-boys': 20,
  'ssa-pie-cast': 30,
  'ssa-bar-theme': 10,
  'ssa-bar-years': 10,
};

/** Taste rules on top of the validator: charts that pass but would be dull to play. */
const dull = (c: Chart): string | null => {
  const sorted = [...c.values].sort((a, b) => a - b);
  if (c.kind === 'pie') return (sorted[0] ?? 0) < 1 ? 'dull: a slice is under 1%' : null;
  if (c.kind === 'bar') {
    if (c.hiddenSets.length < 3) return 'dull: fewer than 3 hidden sets';
    const median = ((sorted[5] ?? 0) + (sorted[6] ?? 0)) / 2;
    if (median < 0.06 * (sorted[11] ?? 0)) return 'dull: one bar dwarfs the rest';
  }
  return null;
};

const tally = (map: Map<string, number>, key: string): void => {
  map.set(key, (map.get(key) ?? 0) + 1);
};

const main = async (): Promise<void> => {
  const sources = new Map<string, string>();
  for (const k of KEPT) {
    const { license, source } = await checkLicense(k.id);
    if (license !== 'CC BY-4.0') throw new Error(`${k.id}: license is "${license}"`);
    sources.set(k.id, source);
  }
  const candidates = [
    ...(await worldBankCandidates()),
    ...(await noaaCandidates()),
    ...(await wikimediaCandidates()),
    ...(await npsCandidates()),
    ...(await ssaCandidates()),
    ...(await surveyCandidates()),
  ];

  const rejected = new Map<string, number>();
  let droppedVariants = 0;
  const bank: Record<ChartKind, Chart[]> = { line: [], bar: [], pie: [] };
  const perSeries = new Map<string, number>();
  const perEntity = new Map<string, number>();
  const bySource = new Map<string, number>();

  // Take one chart from each series in turn, so no series eats the per-country allowance.
  const queues = new Map<string, Candidate[]>();
  for (const c of candidates) queues.set(c.series, [...(queues.get(c.series) ?? []), c]);
  const order = [...queues.entries()].map(([series, q]) => ({
    series,
    q: shuffled(q, series),
  }));
  for (let i = 0; order.some(({ q }) => i < q.length); i++) {
    for (const { series, q } of order) {
      const cand = q[i];
      if (!cand) continue;
      const kind = cand.chart.kind;
      const { chart, problems, dropped } = prune(cand.chart);
      if (!chart) {
        problems.forEach((p) => tally(rejected, `${kind}: ${p}`));
        continue;
      }
      const why = dull(chart);
      if (why) {
        tally(rejected, `${kind}: ${why}`);
        continue;
      }
      const entityKey = `${kind}:${cand.entity}`;
      const tooNiche = niche(cand);
      if (tooNiche && !PINNED.has(chart.id)) {
        tally(rejected, `${kind}: ${tooNiche}`);
        continue;
      }
      if (PINNED.has(chart.id)) {
        tally(perSeries, series);
        tally(perEntity, entityKey);
        tally(bySource, `${kind}: ${cand.source}`);
        bank[kind].push(chart);
        continue;
      }
      if ((perSeries.get(series) ?? 0) >= (SERIES_CAPS[series] ?? SERIES_CAP[kind])) {
        tally(rejected, `${kind}: over the cap for its series`);
        continue;
      }
      if ((perEntity.get(entityKey) ?? 0) >= ENTITY_CAP[kind]) {
        tally(rejected, `${kind}: over the cap for its country or place`);
        continue;
      }
      droppedVariants += dropped;
      tally(perSeries, series);
      tally(perEntity, entityKey);
      tally(bySource, `${kind}: ${cand.source}`);
      bank[kind].push(chart);
    }
  }

  // Posted days keep exactly the charts players saw, even if the source data or code changed since.
  const frozen = new Set(
    Object.entries(PINS)
      .filter(([d]) => Number(d) <= POSTED_THROUGH)
      .flatMap(([, ids]) => ids)
  );
  for (const kind of ['line', 'bar', 'pie'] as const) {
    const before: Chart[] = JSON.parse(readFileSync(join(OUT, `${kind}.json`), 'utf8'));
    for (const old of before.filter((c) => frozen.has(c.id))) {
      bank[kind] = [...bank[kind].filter((c) => c.id !== old.id), old];
    }
  }

  const all = Object.values(bank).flat();
  const missing = [...PINNED].filter((id) => !all.some((c) => c.id === id));
  if (missing.length > 0) throw new Error(`Pinned charts missing from the bank: ${missing.join(', ')}`);
  const bad = all.flatMap((c) => validate(c).map((p) => `${c.id}: ${p}`));
  const dup = duplicateIds(all);
  if (bad.length > 0 || dup.length > 0) throw new Error(`Invalid bank: ${[...bad, ...dup].join('; ')}`);

  mkdirSync(OUT, { recursive: true });
  for (const kind of ['line', 'bar', 'pie'] as const) {
    // Plain code-unit order, not locale order: day selection depends on it.
    const charts = bank[kind].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    writeFileSync(join(OUT, `${kind}.json`), `[\n${charts.map((c) => JSON.stringify(c)).join(',\n')}\n]\n`);
    console.log(`${kind}: ${charts.length}`);
  }
  writeFileSync(join(here, 'LICENCES.md'), licencesMarkdown(sources));

  const show = (m: Map<string, number>): void =>
    [...m.entries()].sort().forEach(([k, v]) => console.log(`  ${k}: ${v}`));
  console.log('By source');
  show(bySource);
  console.log('By series');
  show(perSeries);
  console.log(`Rejected (of ${candidates.length} candidates; a chart can have several reasons)`);
  show(rejected);
  console.log(`Variants dropped from kept charts: ${droppedVariants}`);
};

await main();
