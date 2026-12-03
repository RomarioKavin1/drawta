/**
 * Everyday survey and lifestyle data people can reason about:
 * - FiveThirtyEight data repo (CC BY 4.0): the 2015 Thanksgiving poll, the steak survey and the candy power ranking.
 * - Our World in Data grapher CSVs (CC BY 4.0): internet use and meat eaten in the United States.
 * One cached request per file.
 */
import { cachedText } from './fetch';
import { makeBar, makeLine, makePie, type Meta } from './make';
import type { Candidate } from './build';

const FTE = 'https://raw.githubusercontent.com/fivethirtyeight/data/master/';
const OWID = 'https://ourworldindata.org/grapher/';
const OWID_CSV = '.csv?v=1&csvType=full&useColumnShortNames=true';

/** Splits CSV text into rows, honouring quoted fields. */
const parseCsv = (text: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length > 0) rows.push([...row, cell]);
  return rows;
};

const fteMeta = (
  id: string,
  title: string,
  unit: string,
  folder: string,
  tags: string[]
): Meta => ({
  id,
  title,
  unit,
  source: 'FiveThirtyEight',
  sourceUrl: `https://github.com/fivethirtyeight/data/tree/master/${folder}`,
  license: 'CC BY 4.0',
  tags,
});

const owidMeta = (
  id: string,
  title: string,
  unit: string,
  slug: string,
  tags: string[]
): Meta => ({
  id,
  title,
  unit,
  source: 'Our World in Data',
  sourceUrl: `${OWID}${slug}`,
  license: 'CC BY 4.0',
  tags,
});

const column = (rows: string[][], has: string): number =>
  (rows[0] ?? []).findIndex((h) => h.includes(has));

/** Answers to one poll question, counted; renamed and filtered by `keep` (answer -> label). */
const tally = (
  rows: string[][],
  question: string,
  keep: Record<string, string>
) => {
  const i = column(rows, question);
  const counts = new Map<string, number>();
  for (const r of rows.slice(1)) {
    const label = keep[r[i] ?? ''];
    if (label) counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts].map(([label, value]) => ({ label, value }));
};

/** How many respondents ticked each option of a select-all question. */
const ticks = (
  rows: string[][],
  question: string,
  keep: Record<string, string>
) =>
  Object.entries(keep).map(([option, label]) => {
    const i = (rows[0] ?? []).findIndex(
      (h) => h.includes(question) && h.endsWith(`- ${option}`)
    );
    return {
      label,
      value: rows.slice(1).filter((r) => (r[i] ?? '') !== '').length,
    };
  });

const thanksgiving = async (): Promise<Candidate[]> => {
  const text = await cachedText(
    'surveys/thanksgiving-2015.csv',
    `${FTE}thanksgiving-2015/thanksgiving-2015-poll-data.csv`
  );
  if (!text) return [];
  const rows = parseCsv(text).filter((r, i) => i === 0 || r[1] === 'Yes');
  const folder = 'thanksgiving-2015';
  const pie = (
    id: string,
    title: string,
    slices: { label: string; value: number }[]
  ): Candidate => ({
    source: 'surveys',
    series: 'survey-pie',
    entity: id,
    chart: makePie(
      fteMeta(`fte-pie-${id}`, title, '% of households', folder, [
        'food',
        'thanksgiving',
      ]),
      slices,
      null
    ),
  });
  const celebrating = rows.length - 1;
  const sides = ticks(rows, 'side dishes', {
    'Brussel sprouts': 'Brussels sprouts',
    Carrots: 'Carrots',
    Corn: 'Corn',
    Cornbread: 'Cornbread',
    'Fruit salad': 'Fruit salad',
    'Green beans/green bean casserole': 'Green beans',
    'Macaroni and cheese': 'Mac and cheese',
    'Mashed potatoes': 'Mashed potatoes',
    'Rolls/biscuits': 'Rolls',
    Squash: 'Squash',
    'Vegetable salad': 'Salad',
    'Yams/sweet potato casserole': 'Sweet potatoes',
  });
  return [
    pie(
      'thanksgiving-main',
      'Thanksgiving main dish in US homes',
      tally(rows, 'main dish at your', {
        Turkey: 'Turkey',
        'Ham/Pork': 'Ham',
        Tofurkey: 'Tofurkey',
        Chicken: 'Chicken',
        'Roast beef': 'Roast beef',
      })
    ),
    pie(
      'thanksgiving-cooked',
      'How the Thanksgiving main dish is cooked',
      tally(rows, 'typically cooked?', {
        Baked: 'Baked',
        Roasted: 'Roasted',
        Fried: 'Fried',
        'Other (please specify)': 'Other',
      })
    ),
    pie(
      'cranberry-sauce',
      'Cranberry sauce at Thanksgiving',
      tally(rows, 'cranberry sauce', {
        Canned: 'Canned',
        Homemade: 'Homemade',
        None: 'None',
        'Other (please specify)': 'Other',
      })
    ),
    pie(
      'stuffing',
      'Stuffing at Thanksgiving',
      tally(rows, 'stuffing/dressing', {
        'Bread-based': 'Bread',
        'Rice-based': 'Rice',
        None: 'None',
        'Other (please specify)': 'Other',
      })
    ),
    pie(
      'thanksgiving-pies',
      'Pies at Thanksgiving: the big four',
      ticks(rows, 'type of pie', {
        Pumpkin: 'Pumpkin',
        Apple: 'Apple',
        Pecan: 'Pecan',
        'Sweet Potato': 'Sweet potato',
      })
    ),
    {
      source: 'surveys',
      series: 'survey-bar',
      entity: 'thanksgiving-sides',
      chart: makeBar(
        fteMeta(
          'fte-bar-thanksgiving-sides',
          'Thanksgiving side dishes on the table',
          '% of households',
          folder,
          ['food', 'thanksgiving']
        ),
        sides.map((s) => s.label),
        sides.map((s) => (100 * s.value) / celebrating)
      ),
    },
  ];
};

const steak = async (): Promise<Candidate[]> => {
  const text = await cachedText(
    'surveys/steak.csv',
    `${FTE}steak-survey/steak-risk-survey.csv`
  );
  if (!text) return [];
  const rows = parseCsv(text);
  return [
    {
      source: 'surveys',
      series: 'survey-pie',
      entity: 'steak',
      chart: makePie(
        fteMeta(
          'fte-pie-steak',
          'How Americans like their steak',
          '% of steak eaters',
          'steak-survey',
          ['food']
        ),
        tally(rows, 'steak prepared', {
          Rare: 'Rare',
          'Medium rare': 'Medium rare',
          Medium: 'Medium',
          'Medium Well': 'Medium well',
          Well: 'Well done',
        }),
        null
      ),
    },
  ];
};

const CANDY: Record<string, string> = {
  "Reese's Peanut Butter cup": "Reese's cups",
  Twix: 'Twix',
  'Kit Kat': 'Kit Kat',
  Snickers: 'Snickers',
  'Milky Way': 'Milky Way',
  "M&M's": "M&M's",
  'Skittles original': 'Skittles',
  Starburst: 'Starburst',
  "Hershey's Milk Chocolate": "Hershey's bar",
  'Sour Patch Kids': 'Sour Patch Kids',
  'Candy Corn': 'Candy corn',
  'Tootsie Roll Midgies': 'Tootsie Rolls',
};

const candy = async (): Promise<Candidate[]> => {
  const text = await cachedText(
    'surveys/candy.csv',
    `${FTE}candy-power-ranking/candy-data.csv`
  );
  if (!text) return [];
  const rows = parseCsv(text);
  const win = column(rows, 'winpercent');
  const found = rows.slice(1).filter((r) => CANDY[r[0] ?? '']);
  return [
    {
      source: 'surveys',
      series: 'survey-bar',
      entity: 'candy',
      chart: makeBar(
        fteMeta(
          'fte-bar-candy',
          'Halloween candy: how often each wins a head-to-head',
          '% of match-ups won',
          'candy-power-ranking',
          ['food', 'halloween']
        ),
        found.map((r) => CANDY[r[0] ?? ''] ?? ''),
        found.map((r) => Number(r[win]))
      ),
    },
  ];
};

const internet = async (): Promise<Candidate[]> => {
  const slug = 'share-of-individuals-using-the-internet';
  const text = await cachedText(
    `surveys/${slug}.csv`,
    `${OWID}${slug}${OWID_CSV}`
  );
  if (!text) return [];
  const rows = parseCsv(text).filter(
    (r) => r[0] === 'United States' && Number(r[2]) >= 1993
  );
  return [
    {
      source: 'surveys',
      series: 'owid-line',
      entity: 'internet-us',
      chart: makeLine(
        owidMeta(
          'owid-line-internet-us',
          'Americans using the internet, 1993 to 2023',
          '% of people',
          slug,
          ['tech']
        ),
        rows.map((r) => r[2] ?? ''),
        rows.map((r) => Number(r[3]))
      ),
    },
  ];
};

const meat = async (): Promise<Candidate[]> => {
  const slug = 'per-capita-meat-type';
  const text = await cachedText(
    `surveys/${slug}.csv`,
    `${OWID}${slug}${OWID_CSV}`
  );
  if (!text) return [];
  const rows = parseCsv(text);
  const us = rows
    .filter((r) => r[0] === 'United States')
    .sort((a, b) => Number(b[2]) - Number(a[2]))[0];
  if (!us) return [];
  const pick = (has: string) => Number(us[column(rows, has)]);
  return [
    {
      source: 'surveys',
      series: 'owid-pie',
      entity: 'meat-us',
      chart: makePie(
        owidMeta(
          'owid-pie-meat-us',
          `Meat and fish Americans eat, ${us[2]}`,
          '% of kilograms eaten',
          slug,
          ['food']
        ),
        [
          { label: 'Chicken and poultry', value: pick('meat__poultry') },
          { label: 'Beef', value: pick('meat__beef') },
          { label: 'Pork', value: pick('meat__pig') },
          { label: 'Fish and seafood', value: pick('fish_and_seafood') },
        ],
        null
      ),
    },
  ];
};

export const surveyCandidates = async (): Promise<Candidate[]> => [
  ...(await thanksgiving()),
  ...(await steak()),
  ...(await candy()),
  ...(await internet()),
  ...(await meat()),
];
