/** NOAA/NCEI Global Summary of the Month: US airport and city stations, 1995-2024. */
import { cachedText } from './fetch';
import { at, list, num, str } from './json';
import { makeBar, makeLine, makePie, scaleCounts, shuffled, type Meta } from './make';
import type { Candidate } from './build';

const STATIONS: readonly (readonly [string, string])[] = [
  ['USW00024233', 'Seattle'], ['USW00023234', 'San Francisco'], ['USW00023174', 'Los Angeles'],
  ['USW00023188', 'San Diego'], ['USW00023183', 'Phoenix'], ['USW00023169', 'Las Vegas'],
  ['USW00003017', 'Denver'], ['USW00024127', 'Salt Lake City'], ['USW00094846', 'Chicago'],
  ['USW00014922', 'Minneapolis'], ['USW00014733', 'Buffalo'], ['USW00094728', 'New York City'],
  ['USW00014739', 'Boston'], ['USW00012839', 'Miami'], ['USW00012916', 'New Orleans'],
  ['USW00012960', 'Houston'], ['USW00003927', 'Dallas'], ['USW00013874', 'Atlanta'],
  ['USW00026451', 'Anchorage'], ['USW00026411', 'Fairbanks'], ['USW00025309', 'Juneau'],
  ['USW00022521', 'Honolulu'], ['USW00021504', 'Hilo'], ['USW00024229', 'Portland, Oregon'],
  ['USW00023160', 'Tucson'], ['USW00023050', 'Albuquerque'], ['USW00094847', 'Detroit'],
  ['USW00014913', 'Duluth'], ['USW00014742', 'Burlington'], ['USW00014820', 'Cleveland'],
  ['USW00003103', 'Flagstaff'], ['USW00023232', 'Sacramento'], ['USW00026617', 'Nome'],
  ['USW00027502', 'Utqiagvik'], ['USW00012842', 'Tampa'],
  ['USW00003947', 'Kansas City'], ['USW00024157', 'Spokane'], ['USW00094850', 'Marquette'],
  ['USW00014607', 'Caribou'], ['USW00014771', 'Syracuse'], ['USW00023185', 'Reno'],
  ['USW00024131', 'Boise'], ['USW00024033', 'Billings'],
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FIRST = 1995;
const LAST = 2024;

export type Station = { id: string; city: string; name: string; get: (field: string, year: number, month: number) => number };

export const loadStations = async (): Promise<Station[]> => {
  const out: Station[] = [];
  for (const [id, city] of STATIONS) {
    const url =
      'https://www.ncei.noaa.gov/access/services/data/v1?dataset=global-summary-of-the-month' +
      `&stations=${id}&startDate=${FIRST}-01-01&endDate=${LAST}-12-31&dataTypes=PRCP,SNOW,TAVG` +
      '&units=metric&format=json&includeStationName=true';
    const rows = list(JSON.parse((await cachedText(`noaa/${id}.json`, url)) ?? '[]'));
    const byDate = new Map(rows.map((r) => [str(at(r, 'DATE')), r]));
    out.push({
      id,
      city,
      name: str(at(rows[0], 'NAME')),
      get: (field, year, month) => num(at(byDate.get(`${year}-${String(month).padStart(2, '0')}`), field)),
    });
  }
  return out;
};

const years = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i);
const months = MONTHS.map((_, i) => i + 1);
const sum = (a: readonly number[]): number => a.reduce((s, x) => s + x, 0);

const meta = (s: Station, id: string, title: string, unit: string): Meta => ({
  id,
  title,
  unit,
  source: 'NOAA National Centers for Environmental Information',
  sourceUrl: `https://www.ncei.noaa.gov/access/past-weather/${s.id}`,
  license: 'Public domain (US federal)',
  tags: ['weather', s.city.toLowerCase()],
});

export const noaaCandidates = async (): Promise<Candidate[]> => {
  const stations = await loadStations();
  const out: Candidate[] = [];
  const add = (c: Omit<Candidate, 'source'>): void => {
    out.push({ source: 'noaa', ...c });
  };

  for (const s of stations) {
    const slug = s.city.toLowerCase().replace(/[^a-z]+/g, '-');
    const yearTotals = (f: string): number[] => years.map((y) => sum(months.map((m) => s.get(f, y, m))));
    const start = 2021;
    const run = [start, start + 1, start + 2].flatMap((y) => months.map((m) => [y, m] as const));
    const runLabels = run.map(([y, m]) => `${MONTHS[m - 1] ?? ''} ${y}`);

    add({
      series: 'noaa-temp-month', entity: s.city,
      chart: makeLine(
        meta(s, `noaa-line-temp-${slug}`, `${s.city}: average temperature by month`, '°C'),
        runLabels.slice(0, 24), run.slice(0, 24).map(([y, m]) => s.get('TAVG', y, m))
      ),
    });
    add({
      series: 'noaa-rain-month', entity: s.city,
      chart: makeLine(
        meta(s, `noaa-line-rain-month-${slug}`, `${s.city}: rain and melted snow by month`, 'mm'),
        runLabels, run.map(([y, m]) => s.get('PRCP', y, m))
      ),
    });
    add({
      series: 'noaa-rain-year', entity: s.city,
      chart: makeLine(
        meta(s, `noaa-line-rain-year-${slug}`, `${s.city}: total rain and melted snow per year`, 'mm'),
        years.map(String), yearTotals('PRCP')
      ),
    });
    add({
      series: 'noaa-snow-year', entity: s.city,
      chart: makeLine(
        meta(s, `noaa-line-snow-year-${slug}`, `${s.city}: snowfall per calendar year`, 'mm'),
        years.map(String), yearTotals('SNOW')
      ),
    });

    const barYear = 2019 + (shuffled([0, 1, 2, 3, 4, 5], slug)[0] ?? 0);
    add({
      series: 'noaa-rain-bars', entity: s.city,
      chart: makeBar(
        meta(s, `noaa-bar-rain-${slug}`, `${s.city}: rain and melted snow by month, ${barYear}`, 'mm'),
        MONTHS, months.map((m) => s.get('PRCP', barYear, m))
      ),
    });
    const snow = years.slice(-12);
    add({
      series: 'noaa-snow-bars', entity: s.city,
      chart: makeBar(
        meta(s, `noaa-bar-snow-${slug}`, `${s.city}: snowfall per calendar year`, 'mm'),
        snow.map(String), snow.map((y) => sum(months.map((m) => s.get('SNOW', y, m))))
      ),
    });

    const recent = years.slice(-10);
    const season = (ms: number[]): number => sum(recent.flatMap((y) => ms.map((m) => s.get('PRCP', y, m))));
    add({
      series: 'noaa-season-pie', entity: s.city,
      chart: makePie(
        meta(s, `noaa-pie-season-${slug}`, `${s.city}: when rain and snow fall, 2015–2024`, '% of the total'),
        [
          { label: 'Winter (Dec–Feb)', value: season([12, 1, 2]) },
          { label: 'Spring (Mar–May)', value: season([3, 4, 5]) },
          { label: 'Summer (Jun–Aug)', value: season([6, 7, 8]) },
          { label: 'Autumn (Sep–Nov)', value: season([9, 10, 11]) },
        ],
        null
      ),
    });
  }

  // Twelve cities side by side, one measure each.
  const groups: readonly (readonly [string, string, string, string, readonly string[]])[] = [
    ['west', 'West of the Rockies', 'PRCP', 'rain and melted snow', ['Seattle', 'San Francisco', 'Los Angeles', 'San Diego', 'Phoenix', 'Las Vegas', 'Salt Lake City', 'Portland, Oregon', 'Tucson', 'Sacramento', 'Reno', 'Spokane']],
    ['wide', 'Twelve US cities', 'PRCP', 'rain and melted snow', ['Hilo', 'Juneau', 'Miami', 'New Orleans', 'Phoenix', 'Las Vegas', 'Denver', 'Chicago', 'Utqiagvik', 'San Diego', 'Boston', 'Atlanta']],
    ['snow', 'Northern US cities', 'SNOW', 'snowfall', ['Anchorage', 'Boston', 'Buffalo', 'Caribou', 'Chicago', 'Cleveland', 'Denver', 'Detroit', 'Duluth', 'Minneapolis', 'New York City', 'Spokane']],
  ];
  for (const [key, label, field, noun, cities] of groups) {
    for (const y of [2022, 2023, 2024]) {
      const picked = [...cities].sort().map((c) => stations.find((s) => s.city === c));
      const first = picked[0];
      if (!first) continue;
      const { values, unit } = scaleCounts(
        picked.map((s) => (s ? sum(months.map((m) => s.get(field, y, m))) : NaN)), 'mm'
      );
      add({
        series: 'noaa-city-bars', entity: `${key}-${y}`,
        chart: makeBar(
          {
            ...meta(first, `noaa-bar-${key}-${y}`, `${label}: ${noun}, ${y}`, unit === 'mm' ? 'mm' : 'mm (thousands)'),
            sourceUrl: 'https://www.ncei.noaa.gov/metadata/geoportal/rest/metadata/item/gov.noaa.ncdc:C00946/html',
            tags: ['weather', 'united states'],
          },
          [...cities].sort(), values
        ),
      });
    }
  }
  return out;
};
