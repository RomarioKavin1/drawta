/**
 * US National Park Service visitor use statistics (IRMA Stats REST API): recreation visits per month, 2000-2025.
 * The NPS visitor use statistics data package is listed on data.gov as CC0. One cached request per park.
 */
import { cachedText } from './fetch';
import { at, list, num } from './json';
import { makeBar, makeLine, makePie, scaleCounts, type Meta } from './make';
import type { Candidate } from './build';

/** Unit code, short name. National parks first, then a few famous non-park sites. */
const PARKS: readonly (readonly [string, string])[] = [
  ['ACAD', 'Acadia'], ['ARCH', 'Arches'], ['BADL', 'Badlands'], ['BIBE', 'Big Bend'], ['BISC', 'Biscayne'],
  ['BLCA', 'Black Canyon of the Gunnison'], ['BRCA', 'Bryce Canyon'], ['CANY', 'Canyonlands'],
  ['CARE', 'Capitol Reef'], ['CAVE', 'Carlsbad Caverns'], ['CHIS', 'Channel Islands'], ['CONG', 'Congaree'],
  ['CRLA', 'Crater Lake'], ['CUVA', 'Cuyahoga Valley'], ['DENA', 'Denali'],
  ['DRTO', 'Dry Tortugas'], ['EVER', 'Everglades'], ['JEFF', 'Gateway Arch'], ['GLAC', 'Glacier'],
  ['GLBA', 'Glacier Bay'], ['GRCA', 'Grand Canyon'], ['GRTE', 'Grand Teton'], ['GRBA', 'Great Basin'],
  ['GRSA', 'Great Sand Dunes'], ['GRSM', 'Great Smoky Mountains'], ['GUMO', 'Guadalupe Mountains'],
  ['HALE', 'Haleakalā'], ['HAVO', 'Hawaiʻi Volcanoes'], ['HOSP', 'Hot Springs'], ['INDU', 'Indiana Dunes'],
  ['ISRO', 'Isle Royale'], ['JOTR', 'Joshua Tree'], ['KATM', 'Katmai'], ['KEFJ', 'Kenai Fjords'],
  ['KICA', 'Kings Canyon'], ['LACL', 'Lake Clark'], ['LAVO', 'Lassen Volcanic'], ['MACA', 'Mammoth Cave'],
  ['MEVE', 'Mesa Verde'], ['MORA', 'Mount Rainier'], ['NERI', 'New River Gorge'], ['NOCA', 'North Cascades'],
  ['OLYM', 'Olympic'], ['PEFO', 'Petrified Forest'], ['PINN', 'Pinnacles'], ['REDW', 'Redwood'],
  ['ROMO', 'Rocky Mountain'], ['SAGU', 'Saguaro'], ['SEQU', 'Sequoia'], ['SHEN', 'Shenandoah'],
  ['THRO', 'Theodore Roosevelt'], ['VIIS', 'Virgin Islands'], ['VOYA', 'Voyageurs'], ['WHSA', 'White Sands'],
  ['WICA', 'Wind Cave'], ['WRST', 'Wrangell-St. Elias'], ['YELL', 'Yellowstone'], ['YOSE', 'Yosemite'],
  ['ZION', 'Zion'],
  ['STLI', 'Statue of Liberty'], ['LINC', 'Lincoln Memorial'], ['GOGA', 'Golden Gate'],
  ['BLRI', 'Blue Ridge Parkway'], ['MORU', 'Mount Rushmore'], ['DETO', 'Devils Tower'],
  ['CANA', 'Canaveral'], ['CASA', 'Castillo de San Marcos'], ['PUHO', 'Puʻuhonua o Hōnaunau'],
  ['KAHO', 'Kaloko-Honokōhau'], ['LARO', 'Lake Roosevelt'], ['SAJH', 'San Juan Island'],
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FIRST = 2000;
const LAST = 2025;

/** Three years of months: the seasonal shape, drawn as a line. */
const MONTH_LINES = [
  'YELL', 'GRCA', 'ZION', 'GRSM', 'ACAD', 'EVER', 'GLAC', 'YOSE', 'JOTR', 'DENA', 'HAVO', 'OLYM', 'ARCH',
  'ROMO', 'SHEN', 'GRTE', 'BRCA', 'MORA', 'CRLA', 'BIBE', 'SAGU', 'CUVA', 'INDU', 'KEFJ', 'WHSA',
];
/** 2019 to 2021 instead: the spring 2020 closures make a fun dip. */
const DIP_LINES = new Set(['YOSE', 'ARCH', 'GRCA', 'HAVO']);
/** Yearly totals, 2000 to 2025. */
const YEAR_LINES = [
  'GRCA', 'GRSM', 'YOSE', 'ROMO', 'GLAC', 'JOTR', 'BRCA', 'DENA', 'OLYM',
  'CUVA', 'INDU', 'EVER', 'STLI', 'LINC',
];
/** One year's months as twelve bars. */
const MONTH_BARS = [
  'ZION', 'YELL', 'ACAD', 'EVER', 'GLAC', 'GRSM', 'JOTR', 'BRCA', 'OLYM', 'SHEN', 'BIBE', 'ROMO',
  'HOSP', 'CRLA', 'SAGU',
];

/** Groups of exactly twelve parks, one year each. */
const BAR_GROUPS: readonly (readonly [string, string, readonly string[]])[] = [
  ['famous', 'Twelve famous national parks', ['YELL', 'GRCA', 'ZION', 'GRSM', 'ACAD', 'YOSE', 'GLAC', 'ROMO', 'ARCH', 'EVER', 'DENA', 'JOTR']],
  ['desert', 'Desert national parks', ['JOTR', 'GRSA', 'ARCH', 'CANY', 'CARE', 'SAGU', 'PEFO', 'GUMO', 'CAVE', 'WHSA', 'BIBE', 'GRBA']],
  ['mountain', 'Mountain national parks', ['YELL', 'GRTE', 'GLAC', 'ROMO', 'YOSE', 'SEQU', 'KICA', 'MORA', 'NOCA', 'CRLA', 'LAVO', 'GRBA']],
  ['eastern', 'Eastern national parks', ['GRSM', 'SHEN', 'ACAD', 'CUVA', 'NERI', 'CONG', 'MACA', 'INDU', 'ISRO', 'EVER', 'BISC', 'HOSP']],
  ['west-coast', 'West Coast national parks', ['OLYM', 'MORA', 'NOCA', 'CRLA', 'REDW', 'LAVO', 'YOSE', 'SEQU', 'KICA', 'PINN', 'CHIS', 'JOTR']],
  ['quiet', 'Quieter national parks', ['GRBA', 'GUMO', 'CONG', 'ISRO', 'VOYA', 'THRO', 'WICA', 'BLCA', 'LAVO', 'PINN', 'CHIS', 'DRTO']],
  ['landmarks', 'Famous national park sites', ['STLI', 'LINC', 'GOGA', 'BLRI', 'MORU', 'DETO', 'GRSM', 'GRCA', 'YELL', 'JEFF', 'ZION', 'HOSP']],
  ['rockies', 'National parks of the Rockies and plains', ['YELL', 'GRTE', 'GLAC', 'ROMO', 'GRSA', 'MEVE', 'BLCA', 'BADL', 'WICA', 'THRO', 'MORU', 'DETO']],
];

/** Groups of four to six parks shown as shares of their combined visits. */
const PIE_GROUPS: readonly (readonly [string, string, readonly string[]])[] = [
  ['utah', "Utah's Mighty Five", ['ZION', 'BRCA', 'ARCH', 'CANY', 'CARE']],
  ['colorado', "Colorado's national parks", ['ROMO', 'MEVE', 'BLCA', 'GRSA']],
  ['california', 'Six California national parks', ['YOSE', 'JOTR', 'LAVO', 'SEQU', 'KICA', 'REDW']],
  ['alaska', "Alaska's busiest national parks", ['DENA', 'GLBA', 'KEFJ', 'WRST', 'KATM']],
  ['east', 'Big eastern national parks', ['GRSM', 'SHEN', 'ACAD', 'CUVA', 'INDU']],
  ['florida', 'Florida park sites', ['EVER', 'BISC', 'DRTO', 'CANA', 'CASA']],
  ['hawaii', 'Hawaiʻi Island and Maui park sites', ['HAVO', 'HALE', 'PUHO', 'KAHO']],
  ['washington', 'Washington park sites', ['OLYM', 'MORA', 'LARO', 'SAJH']],
  ['wyoming-montana', 'Yellowstone and its neighbours', ['YELL', 'GRTE', 'GLAC', 'DETO']],
  ['southwest', 'Southwest desert parks', ['GRCA', 'SAGU', 'PEFO', 'JOTR', 'WHSA']],
  ['dakotas', 'Dakota park sites', ['BADL', 'WICA', 'THRO', 'MORU']],
  ['islands', 'Island national parks', ['ISRO', 'CHIS', 'VIIS', 'DRTO', 'HALE']],
  ['dc-ny', 'Famous city landmarks', ['STLI', 'LINC', 'GOGA', 'JEFF']],
];
/** Parks whose visits by season are drawn as pies. Only summer-heavy parks pass the 35% rule. */
const SEASON_PIES = [
  'YELL', 'ACAD', 'GLAC', 'GRTE', 'OLYM', 'ROMO', 'MORA', 'CRLA', 'YOSE', 'SHEN', 'DENA', 'LAVO',
];
const SEASONS: readonly (readonly [string, readonly number[]])[] = [
  ['Winter (Dec–Feb)', [12, 1, 2]],
  ['Spring (Mar–May)', [3, 4, 5]],
  ['Summer (Jun–Aug)', [6, 7, 8]],
  ['Autumn (Sep–Nov)', [9, 10, 11]],
];

type Park = { code: string; name: string; get: (year: number, month: number) => number };

const key = (y: number, m: number): string => `${y}-${m}`;

const loadPark = async (code: string, name: string): Promise<Park> => {
  const url =
    `https://irmaservices.nps.gov/v3/rest/stats/visitation?unitCodes=${code}` +
    `&startMonth=1&startYear=${FIRST}&endMonth=12&endYear=${LAST}&format=json`;
  const rows = list(JSON.parse((await cachedText(`nps/${code}.json`, url)) ?? '[]'));
  const byMonth = new Map(rows.map((r) => [key(num(at(r, 'Year')), num(at(r, 'Month'))), num(at(r, 'RecreationVisitors'))]));
  return { code, name, get: (y, m) => byMonth.get(key(y, m)) ?? NaN };
};

const sum = (a: readonly number[]): number => a.reduce((s, x) => s + x, 0);
const months = MONTHS.map((_, i) => i + 1);
const yearTotal = (p: Park | undefined, y: number): number => (p ? sum(months.map((m) => p.get(y, m))) : NaN);

const meta = (id: string, title: string, unit: string, sourceUrl: string, tag: string): Meta => ({
  id,
  title,
  unit,
  source: 'US National Park Service visitor statistics',
  sourceUrl,
  license: 'CC0 1.0',
  tags: ['parks', tag],
});
const parkUrl = (code: string): string => `https://irma.nps.gov/Stats/Reports/Park/${code}`;
const STATS_URL = 'https://irma.nps.gov/Stats/';

export const npsCandidates = async (): Promise<Candidate[]> => {
  const parks = new Map<string, Park>();
  for (const [code, name] of PARKS) parks.set(code, await loadPark(code, name));
  const park = (code: string): Park => {
    const p = parks.get(code);
    if (!p) throw new Error(`Unknown park ${code}`);
    return p;
  };
  const out: Candidate[] = [];
  const add = (c: Omit<Candidate, 'source'>): void => {
    out.push({ source: 'nps', ...c });
  };
  const years = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

  for (const code of MONTH_LINES) {
    const p = park(code);
    const start = DIP_LINES.has(code) ? 2019 : LAST - 2;
    const run = years(start, start + 2).flatMap((y) => months.map((m) => [y, m] as const));
    const { values, unit } = scaleCounts(run.map(([y, m]) => p.get(y, m)), 'visits');
    add({
      series: 'nps-month-line', entity: code,
      chart: makeLine(
        meta(`nps-line-month-${code.toLowerCase()}`, `${p.name} visits by month, ${start} to ${start + 2}`, unit, parkUrl(code), 'season'),
        run.map(([y, m]) => `${MONTHS[m - 1] ?? ''} ${y}`), values
      ),
    });
  }

  const longRun = years(FIRST, LAST);
  for (const code of YEAR_LINES) {
    const p = park(code);
    const { values, unit } = scaleCounts(longRun.map((y) => yearTotal(p, y)), 'visits');
    add({
      series: 'nps-year-line', entity: code,
      chart: makeLine(
        meta(`nps-line-year-${code.toLowerCase()}`, `${p.name} visits per year, ${FIRST} to ${LAST}`, unit, parkUrl(code), 'trend'),
        longRun.map(String), values
      ),
    });
  }

  for (const [i, code] of MONTH_BARS.entries()) {
    const p = park(code);
    const year = LAST - (i % 3);
    const { values, unit } = scaleCounts(months.map((m) => p.get(year, m)), 'visits');
    add({
      series: 'nps-month-bars', entity: code,
      chart: makeBar(
        meta(`nps-bar-month-${code.toLowerCase()}`, `${p.name} visits by month in ${year}`, unit, parkUrl(code), 'season'),
        MONTHS, values
      ),
    });
  }

  for (const [slug, label, codes] of BAR_GROUPS) {
    for (const year of [LAST, LAST - 1]) {
      const ps = codes.map(park).sort((a, b) => (a.name < b.name ? -1 : 1));
      const { values, unit } = scaleCounts(ps.map((p) => yearTotal(p, year)), 'visits');
      add({
        series: 'nps-park-bars', entity: slug,
        chart: makeBar(
          meta(`nps-bar-${slug}-${year}`, `${label}: visits in ${year}`, unit, STATS_URL, 'compare'),
          ps.map((p) => p.name), values
        ),
      });
    }
  }

  for (const [slug, label, codes] of PIE_GROUPS) {
    for (const year of [LAST, LAST - 10]) {
      const ps = codes.map(park);
      add({
        series: 'nps-pie', entity: slug,
        chart: makePie(
          meta(`nps-pie-${slug}-${year}`, `${label}: share of ${year} visits`, '% of visits', STATS_URL, 'compare'),
          ps.map((p) => ({ label: p.name, value: yearTotal(p, year) })), null
        ),
      });
    }
  }

  const span = years(LAST - 2, LAST);
  for (const code of SEASON_PIES) {
    const p = park(code);
    add({
      series: 'nps-season-pie', entity: code,
      chart: makePie(
        meta(`nps-pie-season-${code.toLowerCase()}`, `${p.name}: visits by season, ${LAST - 2} to ${LAST}`, '% of visits', parkUrl(code), 'season'),
        SEASONS.map(([label, ms]) => ({ label, value: sum(span.flatMap((y) => ms.map((m) => p.get(y, m)))) })),
        null
      ),
    });
  }
  return out;
};
