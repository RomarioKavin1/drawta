/** World Bank World Development Indicators. Only indicators that pass the licence check are ever fetched. */
import { cachedText, parseJson } from './fetch';
import { at, list, num, str } from './json';
import { makeBar, makeLine, makePie, scaleCounts, shuffled, type Meta } from './make';
import type { Candidate } from './build';
import { KEPT, metaUrl, type Kept } from './indicators';

const NAMES: Readonly<Record<string, string>> = {
  ARG: 'Argentina', AUS: 'Australia', AUT: 'Austria', BEL: 'Belgium', BGR: 'Bulgaria', BRA: 'Brazil', BTN: 'Bhutan',
  BWA: 'Botswana', CAN: 'Canada', CHE: 'Switzerland', CHL: 'Chile', CHN: 'China', CRI: 'Costa Rica', CYP: 'Cyprus',
  CZE: 'Czechia', DEU: 'Germany', DNK: 'Denmark', DOM: 'Dominican Republic', ECU: 'Ecuador', EGY: 'Egypt',
  ESP: 'Spain', EST: 'Estonia', FIN: 'Finland', FJI: 'Fiji', FRA: 'France', GAB: 'Gabon', GBR: 'United Kingdom',
  GHA: 'Ghana', GRC: 'Greece', GTM: 'Guatemala', GUY: 'Guyana', HUN: 'Hungary', IDN: 'Indonesia', IND: 'India',
  IRL: 'Ireland', ISL: 'Iceland', ITA: 'Italy', JAM: 'Jamaica', JOR: 'Jordan', JPN: 'Japan', KAZ: 'Kazakhstan',
  KEN: 'Kenya', KOR: 'South Korea', LTU: 'Lithuania', LUX: 'Luxembourg', LVA: 'Latvia', MAR: 'Morocco',
  MDG: 'Madagascar', MDV: 'Maldives', MEX: 'Mexico', MLT: 'Malta', MNG: 'Mongolia', MUS: 'Mauritius', MWI: 'Malawi',
  MYS: 'Malaysia', NAM: 'Namibia', NLD: 'Netherlands', NOR: 'Norway', NPL: 'Nepal', NZL: 'New Zealand', OMN: 'Oman',
  PAN: 'Panama', PER: 'Peru', PHL: 'Philippines', POL: 'Poland', PRT: 'Portugal', PRY: 'Paraguay', ROU: 'Romania',
  SEN: 'Senegal', SGP: 'Singapore', SLV: 'El Salvador', SVK: 'Slovakia', SVN: 'Slovenia', SWE: 'Sweden',
  SUR: 'Suriname', THA: 'Thailand', TTO: 'Trinidad and Tobago', TUN: 'Tunisia', TUR: 'Türkiye', TZA: 'Tanzania',
  UGA: 'Uganda', URY: 'Uruguay', USA: 'United States', UZB: 'Uzbekistan', VNM: 'Vietnam', ZAF: 'South Africa',
  ZMB: 'Zambia', BOL: 'Bolivia', COL: 'Colombia', VEN: 'Venezuela', BLZ: 'Belize', HND: 'Honduras', CUB: 'Cuba',
  BHS: 'Bahamas', BRB: 'Barbados', LAO: 'Laos', KHM: 'Cambodia', BRN: 'Brunei', LKA: 'Sri Lanka', CIV: 'Ivory Coast',
  BEN: 'Benin', TGO: 'Togo', GMB: 'Gambia', CMR: 'Cameroon', ALB: 'Albania', HRV: 'Croatia',
  PNG: 'Papua New Guinea', WSM: 'Samoa', TON: 'Tonga', VUT: 'Vanuatu', NGA: 'Nigeria', CPV: 'Cabo Verde',
};

/** Twelve countries each. */
const GROUPS: readonly (readonly [string, string])[] = [
  ['South America', 'ARG BOL BRA CHL COL ECU GUY PER PRY SUR URY VEN'],
  ['Northern Europe', 'DNK EST FIN GBR IRL ISL LTU LVA NLD NOR POL SWE'],
  ['Southern Europe', 'ALB BGR CYP ESP GRC HRV ITA MLT PRT ROU SVN TUR'],
  ['Central Europe', 'AUT BEL CHE CZE DEU FRA HUN LUX NLD POL SVK SVN'],
  ['Central America and Caribbean', 'BHS BLZ BRB CRI CUB DOM GTM HND JAM PAN SLV TTO'],
  ['East and Southeast Asia', 'BRN CHN IDN JPN KHM KOR LAO MNG MYS PHL THA VNM'],
  ['Twelve African countries', 'BEN BWA CIV CMR GHA KEN MAR MDG NAM SEN TUN ZAF'],
  ['Asia and the Pacific', 'AUS BTN FJI IND LKA MDV NPL NZL PNG TON VUT WSM'],
  ['Twelve big economies', 'AUS BRA CAN CHN DEU ESP FRA GBR IND ITA JPN USA'],
];

type Data = (iso: string, year: number) => number;

const FROM = 1990;
const TO = 2024;

const load = async (id: string): Promise<Data> => {
  const url = `https://api.worldbank.org/v2/country/all/indicator/${id}?format=json&date=${FROM}:${TO}&per_page=20000`;
  const body = await cachedText(`worldbank/data/${id}.json`, url);
  const map = new Map<string, number>();
  for (const r of list(at(parseJson(body ?? '[]'), 1)))
    map.set(`${str(at(r, 'countryiso3code'))}${str(at(r, 'date'))}`, num(at(r, 'value')));
  return (iso, year) => map.get(`${iso}${year}`) ?? NaN;
};

export const checkLicense = async (id: string): Promise<{ license: string; source: string }> => {
  const body = await cachedText(`worldbank/meta/${id}.json`, metaUrl(id));
  const items = list(at(parseJson(body ?? '{}'), 'source', 0, 'concept', 0, 'variable', 0, 'metatype'));
  const get = (k: string): string => str(at(items.find((x) => at(x, 'id') === k), 'value'));
  return { license: get('License_Type'), source: get('Source').replace(/\s+/g, ' ').trim() };
};

const slugOf = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const metaFor = (k: Kept, id: string, title: string, unit: string, where: string, adapted: boolean): Meta => ({
  id: slugOf(id),
  title,
  unit,
  source: `${k.credit} via World Bank, CC BY 4.0 (${adapted ? 'adapted' : 'rounded'})`,
  sourceUrl: `https://data.worldbank.org/indicator/${k.id}`,
  license: 'CC BY 4.0',
  tags: [k.topic, where.toLowerCase()],
});

type PieSpec = {
  key: string;
  lead: string;
  title: (country: string, year: number) => string;
  unit: string;
  year: number;
  other: string | null;
  slices: (get: (id: string) => number) => { label: string; value: number }[];
};

const PIES: readonly PieSpec[] = [
  {
    key: 'gdp', lead: 'NV.SRV.TOTL.ZS', title: (c, y) => `${c}: what the economy is made of, ${y}`, unit: '% of GDP',
    year: 2022, other: null,
    slices: (g) => {
      const a = g('NV.AGR.TOTL.ZS');
      const m = g('NV.IND.MANF.ZS');
      const i = g('NV.IND.TOTL.ZS');
      const s = g('NV.SRV.TOTL.ZS');
      return [
        { label: 'Farming, forestry and fishing', value: a },
        { label: 'Manufacturing', value: m },
        { label: 'Mining, energy and building', value: i - m },
        { label: 'Services', value: s },
        { label: 'Taxes on products, net', value: 100 - a - i - s },
      ];
    },
  },
  {
    key: 'land', lead: 'AG.LND.AGRI.ZS', title: (c, y) => `${c}: how the land is used, ${y}`, unit: '% of land area',
    year: 2021, other: 'Everything else',
    slices: (g) => {
      const f = g('AG.LND.FRST.ZS');
      const a = g('AG.LND.ARBL.ZS');
      const c = g('AG.LND.CROP.ZS');
      const t = g('AG.LND.AGRI.ZS');
      return [
        { label: 'Forest', value: f },
        { label: 'Crop fields', value: a },
        { label: 'Orchards and vineyards', value: c },
        { label: 'Pasture', value: t - a - c },
        { label: 'Everything else', value: 100 - f - t },
      ];
    },
  },
  {
    key: 'age', lead: 'SP.POP.0014.TO.ZS', title: (c, y) => `${c}: how old people are, ${y}`, unit: '% of the population',
    year: 2023, other: null,
    slices: (g) => {
      const fem = g('SP.POP.TOTL.FE.IN');
      const male = g('SP.POP.TOTL.MA.IN');
      const young =
        ((g('SP.POP.1519.FE.5Y') + g('SP.POP.2024.FE.5Y')) * fem + (g('SP.POP.1519.MA.5Y') + g('SP.POP.2024.MA.5Y')) * male) /
        (fem + male);
      const kids = g('SP.POP.0014.TO.ZS');
      const old = g('SP.POP.65UP.TO.ZS');
      return [
        { label: '0 to 14', value: kids },
        { label: '15 to 24', value: young },
        { label: '25 to 64', value: 100 - kids - old - young },
        { label: '65 and over', value: old },
      ];
    },
  },
  {
    key: 'methane', lead: 'EN.GHG.CH4.AG.MT.CE.AR5', title: (c, y) => `${c}: where methane comes from, ${y}`,
    unit: '% of methane emissions', year: 2022, other: 'Everything else',
    slices: (g) => [
      { label: 'Farming', value: g('EN.GHG.CH4.AG.MT.CE.AR5') },
      { label: 'Waste', value: g('EN.GHG.CH4.WA.MT.CE.AR5') },
      { label: 'Oil, gas and coal leaks', value: g('EN.GHG.CH4.FE.MT.CE.AR5') },
      { label: 'Homes and offices', value: g('EN.GHG.CH4.BU.MT.CE.AR5') },
      {
        label: 'Everything else',
        value: ['IC', 'TR', 'PI', 'IP'].reduce((s, x) => s + g(`EN.GHG.CH4.${x}.MT.CE.AR5`), 0),
      },
    ],
  },
];

export const worldBankCandidates = async (): Promise<Candidate[]> => {
  const out: Candidate[] = [];
  const data = new Map<string, Data>();
  for (const k of KEPT) data.set(k.id, await load(k.id));
  const value = (id: string, iso: string, year: number): number => data.get(id)?.(iso, year) ?? NaN;

  for (const k of KEPT) {
    const { line, bar } = k;
    if (line) {
      const years = Array.from({ length: line.to - FROM + 1 }, (_, i) => FROM + i);
      for (const iso of line.only ?? Object.keys(NAMES)) {
        const country = NAMES[iso] ?? '';
        const raw = years.map((y) => value(k.id, iso, y));
        const { values, unit } = k.count ? scaleCounts(raw, k.unit) : { values: raw, unit: k.unit };
        out.push({
          source: 'worldbank', series: `wb-line-${k.id}`, entity: country,
          chart: makeLine(
            metaFor(k, `wb-line-${k.id}-${iso}`, `${country}: ${line.noun}`, unit, country, false),
            years.map(String), values
          ),
        });
      }
    }
    if (bar) {
      for (const [group, codes] of GROUPS) {
        const isos = codes.split(' ').sort((a, b) => ((NAMES[a] ?? '') < (NAMES[b] ?? '') ? -1 : 1));
        const raw = isos.map((iso) => value(k.id, iso, bar.year));
        const { values, unit } = k.count ? scaleCounts(raw, k.unit) : { values: raw, unit: k.unit };
        out.push({
          source: 'worldbank', series: `wb-bar-${k.id}`, entity: group,
          chart: makeBar(
            metaFor(k, `wb-bar-${k.id}-${group}`, `${group}: ${bar.noun}, ${bar.year}`, unit, group, false),
            isos.map((iso) => NAMES[iso] ?? ''), values
          ),
        });
      }
    }
  }

  for (const p of PIES) {
    const k = KEPT.find((x) => x.id === p.lead);
    if (!k) continue;
    for (const iso of shuffled(Object.keys(NAMES), p.key)) {
      const country = NAMES[iso] ?? '';
      out.push({
        source: 'worldbank', series: `wb-pie-${p.key}`, entity: country,
        chart: makePie(
          metaFor(k, `wb-pie-${p.key}-${iso}`, p.title(country, p.year), p.unit, country, true),
          p.slices((id) => value(id, iso, p.year)), p.other
        ),
      });
    }
  }
  return out;
};
