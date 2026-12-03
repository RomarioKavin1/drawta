/**
 * US baby names: Social Security Administration national data, 1880-2025 (names given to at least 5 babies of
 * one sex in a year). US federal work, public domain; the copy used is released under CC0 1.0.
 */
import { cachedText } from './fetch';
import { makeBar, makeLine, makePie, scaleCounts, type Meta } from './make';
import type { Candidate } from './build';

const FIRST = 1880;
const LAST = 2025;
/**
 * ssa.gov refuses non-browser clients, so the CSV comes from a CC0 copy of the same SSA names.zip, pinned to one
 * commit: https://huggingface.co/datasets/nkrishnaswami/us-ssa-baby-names-national
 */
const REVISION = 'b10af862de8b3bb8d315b2e11d1a334813b3ed8d';
const CSV_URL =
  `https://huggingface.co/datasets/nkrishnaswami/us-ssa-baby-names-national/resolve/${REVISION}/names_ranks_counts.csv`;

/** F or M as recorded by SSA; B is both added together. */
export type Sex = 'F' | 'M' | 'B';
export type Names = { get: (name: string, sex: Sex, year: number) => number };

/** Columns: name, sex, year, rank, count. A missing row means fewer than 5 babies, so 0. */
export const loadNames = async (): Promise<Names> => {
  const text = await cachedText(`ssa/names_ranks_counts-${REVISION.slice(0, 12)}.csv`, CSV_URL);
  if (text === null) throw new Error('SSA names CSV not found');
  const lines = text.split('\n');
  const head = (lines[0] ?? '').trim().split(',');
  const col = (c: string): number => {
    const i = head.indexOf(c);
    if (i < 0) throw new Error(`SSA names CSV has no ${c} column`);
    return i;
  };
  const [iName, iSex, iYear, iCount] = [col('name'), col('sex'), col('year'), col('count')];
  const table = new Map<string, Int32Array>();
  for (let l = 1; l < lines.length; l++) {
    const cells = (lines[l] ?? '').trim().split(',');
    const year = Number(cells[iYear]);
    if (!(year >= FIRST && year <= LAST)) continue;
    const key = `${cells[iName] ?? ''}|${cells[iSex] ?? ''}`;
    let row = table.get(key);
    if (!row) table.set(key, (row = new Int32Array(LAST - FIRST + 1)));
    row[year - FIRST] = Number(cells[iCount]);
  }
  const one = (name: string, sex: 'F' | 'M', year: number): number =>
    table.get(`${name}|${sex}`)?.[year - FIRST] ?? 0;
  return { get: (name, sex, year) => (sex === 'B' ? one(name, 'F', year) + one(name, 'M', year) : one(name, sex, year)) };
};

const WHO: Record<Sex, string> = { F: 'Girls', M: 'Boys', B: 'Babies' };
const slug = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const meta = (id: string, title: string, unit: string, tags: string[]): Meta => ({
  id,
  title,
  unit,
  source: 'US Social Security Administration baby names',
  sourceUrl: 'https://www.ssa.gov/oact/babynames/',
  license: 'Public domain (US federal)',
  tags: ['names', ...tags],
});

/**
 * One name per year. `name:sex:from[:to]`; the window is chosen so the shape has a story: a film, a show, a
 * singer, a long boom or a long fade. Lines end in 2025 unless `to` is given.
 */
const LINES = `
Khaleesi:F:2005 Arya:F:2005 Daenerys:F:2005 Elsa:F:1995 Nala:F:2000 Moana:F:2000 Leia:F:1965:1995 Anakin:M:1995
Kylo:M:2005 Neo:M:1990 Trinity:F:1985:2015 Renesmee:F:2005 Cullen:M:1995 Bella:F:1995 Isabella:F:1990
Hermione:F:1995 Alexa:F:1995 Wednesday:F:2003 Anastasia:F:1985 Bentley:M:1995 Marley:F:1995 Miley:F:2000
Raven:F:1990:2020 Kobe:M:1990 Beyonce:F:1995 Rihanna:F:2000 Adele:F:1995 Ariana:F:1995 Selena:F:1985:2015
Shania:F:1990:2015 Celine:F:1990:2015 Mariah:F:1985:2015 Whitney:F:1975:2005 Britney:F:1985:2010
Shaquille:M:1985:2010 Forrest:M:1985:2010 Rocky:M:1965:1995 Elvis:M:1945:1980 Kizzy:F:1965:1995 Jaime:F:1965:1995
Krystle:F:1970:2000 Ariel:F:1975:2005 Jasmine:F:1970:2010 Madison:F:1980 Jaden:M:1990 Jayden:M:1990 Nevaeh:F:1995
Aaliyah:F:1985 Kehlani:F:2005 Ashley:F:1955 Jennifer:F:1950 Brittany:F:1970:2010 Tiffany:F:1960:2010
Linda:F:1925:1975 Dewey:M:1885:1915 Woodrow:M:1900:1930 Franklin:M:1920:1950 Shirley:F:1920:1965
Marilyn:F:1915:1965 Deanna:F:1925:1955 Gary:M:1920:1965 Greta:F:1990 Mabel:F:1985 Aiden:M:1990 Jacob:M:1975
Heather:F:1955:2005 Crystal:F:1960:2005 Amber:F:1960:2005 Kimberly:F:1945:1995 Lisa:F:1945:1995 Jason:M:1955:2005
Dustin:M:1965:2005 Barbie:F:1950:1990 Everly:F:2000 Thor:M:1995 Loki:M:2000 Liam:M:1970:2012
Ezra:M:1975:2019 Mary:F:1910:1990 Hazel:F:1970:2020 Margot:F:1980:2020 Ophelia:F:1985:2019 Oaklynn:F:2000:2022
Daphne:F:1990:2025 Juno:F:1990:2025 Farrah:F:1960:1990 Tabitha:F:1950:1980 Arwen:F:1995 Legolas:M:2000
`.trim().split(/\s+/);

/** Twelve names in one year, both sexes added together. `title|year|names`. */
const THEME_BARS = `
Gemstone names|2025|Ruby Pearl Jade Opal Amber Crystal Diamond Jewel Sapphire Esmeralda Emerald Onyx
Flower names|2025|Lily Rose Violet Daisy Iris Poppy Jasmine Magnolia Dahlia Marigold Azalea Lotus
Names from Greek myths|2025|Athena Apollo Artemis Ares Persephone Atlas Penelope Calliope Achilles Zeus Hector Selene
Names of US states and cities|2025|Georgia Virginia Carolina Dakota Montana Brooklyn Austin Phoenix Dallas Denver Houston Memphis
Place names|2025|Paris London Brooklyn Savannah Sydney Vienna Milan Rome Boston Aspen Denver Houston
Colour names|2025|Scarlett Violet Hazel Ruby Olive Sage Indigo Sienna Jade Amber Ivory Grey
Tree names|2025|Willow Hazel Rowan Aspen Cedar Juniper Laurel Linden Forest Oakley Maple Cypress
Animal names|2025|Wren Robin Fox Bear Raven Phoenix Wolf Jay Dove Lark Lynx Lion
Space names|2025|Luna Nova Stella Aurora Orion Atlas Sol Mars Celeste Venus Juno Leo
Disney heroine names|2025|Ariel Belle Jasmine Elsa Anna Tiana Raya Elena Alice Wendy Esmeralda Nala
Weather and season names|2025|Summer Autumn Winter Storm Rain Raine Sunny Skye Stormi Misty Breeze Snow
Pop star names|2024|Taylor Travis Selena Ariana Billie Dua Sabrina Rihanna Adele Harry Drake Miley
Month names|2025|January April May June July August Augustus Julius Octavia Junie Augusta Juniper
`.trim().split('\n');

/** One name in twelve years, every fifth year from 1970 to 2025. `name:sex`. */
const YEAR_BARS = `Olivia:F Liam:M Jennifer:F Ashley:F Emma:F Mary:F Michael:M Jessica:F Noah:M Mason:M
Madison:F Isabella:F Ava:F Jacob:M Amanda:F Matthew:M`.split(/\s+/);

/**
 * Shares of a group, both sexes added together. `title|year|names`. Names under 1.5% of the group are left out:
 * build.ts rejects pies with slices under 1%.
 */
const PIES = `
Friends characters' names|2000|Rachel Monica Phoebe Ross Chandler Joey
Brady Bunch names|1970|Marcia Jan Cindy Greg Peter Bobby
Twilight names|2010|Bella Edward Jacob Alice Cullen
Harry Potter names|2010|Harry Hermione Ron Luna Draco
Stranger Things names|2022|Dustin Lucas Will Mike Nancy Max
Frozen names|2015|Elsa Anna Kristoff Olaf Hans
Disney princess names|2015|Ariel Belle Jasmine Aurora Tiana Rapunzel
Game of Thrones names|2019|Arya Khaleesi Sansa Daenerys Tyrion Brienne
Avengers names|2019|Tony Steve Natasha Bruce Clint Wanda
The Office names|2010|Michael Jim Pam Dwight Angela Kevin
Beatles names|1965|John Paul George Ringo
Toy Story names|2000|Woody Buzz Jessie Andy Sid
Hunger Games names|2014|Katniss Peeta Primrose Finnick Haymitch Effie
Encanto names|2022|Mirabel Isabela Luisa Bruno Camilo Dolores
Grey's Anatomy names|2008|Meredith Derek Cristina Izzie Miranda
Gilmore Girls names|2005|Lorelai Rory Luke Lane Paris
Kardashian names|2015|Kim Kourtney Khloe Kendall Kylie
Royal baby names|2016|George Charlotte William Harry Louis
Little Women names|2020|Jo Meg Amy Beth Laurie
Lord of the Rings names|2005|Frodo Arwen Aragorn Legolas Gandalf Samwise
Spice Girls names|1998|Victoria Melanie Emma Geri Mel
Seinfeld names|1995|Jerry George Elaine Kramer Newman
Sex and the City names|2002|Carrie Samantha Charlotte Miranda
Ninja Turtle names|1990|Leonardo Donatello Raphael Michelangelo April
Desperate Housewives names|2006|Susan Lynette Bree Gabrielle Edie
Big Bang Theory names|2012|Sheldon Leonard Penny Howard Raj Amy
Golden Girls names|1987|Dorothy Rose Blanche Sophia
Fresh Prince names|1992|Will Carlton Hilary Ashley Philip Vivian
Paw Patrol names|2018|Chase Marshall Skye Rocky Rubble Zuma
Pride and Prejudice names|2006|Elizabeth Jane Mary Kitty Lydia Darcy
Sopranos names|2002|Tony Carmela Meadow Christopher Paulie
Mad Men names|2010|Don Peggy Joan Betty Roger
Bridgerton names|2022|Daphne Simon Anthony Eloise Penelope Colin
Euphoria names|2021|Rue Jules Cassie Maddy Lexi Nate
Succession names|2022|Logan Kendall Roman Shiv Connor
Peanuts names|1965|Charlie Lucy Linus Sally Schroeder
Gossip Girl names|2009|Serena Blair Dan Nate Chuck Jenny
Spellings of Aiden|2008|Aiden Aidan Ayden Aden Aydan
Spellings of Kaitlyn|2000|Kaitlyn Caitlin Katelyn Kaitlin Caitlyn Katelynn
Spellings of Jayden|2010|Jayden Jaden Jaiden Jaydon Jadyn
Spellings of Brayden|2010|Brayden Braden Braeden Braydon Braiden
Spellings of Madison|2005|Madison Madisyn Maddison Madyson Madisen
Spellings of Kylie|2010|Kylie Kylee Kyleigh Kiley Kyley
Spellings of Hailey|2010|Hailey Haley Hayley Haylee Hailee Haleigh
Spellings of Catherine|1990|Catherine Katherine Kathryn Katharine Kathrine
Spellings of Megan|1990|Megan Meghan Meagan Megen Meaghan
Spellings of Allison|2000|Allison Alison Allyson Alyson Allisson
Spellings of Nicholas|2000|Nicholas Nicolas Nikolas Nickolas Nicklaus
Spellings of Aaliyah|2015|Aaliyah Aliyah Aleah Aliya Aleyah
`.trim().split('\n');

export const ssaCandidates = async (): Promise<Candidate[]> => {
  const n = await loadNames();
  const out: Candidate[] = [];
  const range = (a: number, b: number): number[] => Array.from({ length: b - a + 1 }, (_, i) => a + i);

  for (const spec of LINES) {
    const [name = '', sex = 'F', from = '', to = String(LAST)] = spec.split(':');
    const s = sex as Sex;
    const years = range(Number(from), Number(to));
    const { values, unit } = scaleCounts(years.map((y) => n.get(name, s, y)), 'births');
    out.push({
      source: 'ssa', series: s === 'M' ? 'ssa-line-boys' : 'ssa-line-girls', entity: name,
      chart: makeLine(
        meta(`ssa-line-${slug(name)}-${s.toLowerCase()}-${from}`, `${WHO[s]} named ${name} per year, ${from} to ${to}`,
          unit, [s === 'M' ? 'boys' : 'girls']),
        years.map(String), values
      ),
    });
  }

  for (const row of THEME_BARS) {
    const [what = '', year = '', list = ''] = row.split('|');
    const names = list.split(' ');
    const { values, unit } = scaleCounts(names.map((x) => n.get(x, 'B', Number(year))), 'births');
    out.push({
      source: 'ssa', series: 'ssa-bar-theme', entity: what,
      chart: makeBar(meta(`ssa-bar-${slug(what)}-${year}`, `${what} given to babies in ${year}`, unit, ['babies']),
        names, values),
    });
  }

  const barYears = range(0, 11).map((i) => 1970 + 5 * i);
  for (const spec of YEAR_BARS) {
    const [name = '', sex = 'F'] = spec.split(':');
    const s = sex as Sex;
    const { values, unit } = scaleCounts(barYears.map((y) => n.get(name, s, y)), 'births');
    out.push({
      source: 'ssa', series: 'ssa-bar-years', entity: name,
      chart: makeBar(
        meta(`ssa-bar-years-${slug(name)}-${s.toLowerCase()}`, `${WHO[s]} named ${name}, every fifth year from 1970`, unit,
          [s === 'M' ? 'boys' : 'girls']),
        barYears.map(String), values
      ),
    });
  }

  for (const row of PIES) {
    const [what = '', year = '', list = ''] = row.split('|');
    const counts = list.split(' ').map((x) => ({ label: x, value: n.get(x, 'B', Number(year)) }));
    const total = counts.reduce((a, c) => a + c.value, 0);
    out.push({
      source: 'ssa', series: what.startsWith('Spellings') ? 'ssa-pie-spelling' : 'ssa-pie-cast', entity: what,
      chart: makePie(
        meta(`ssa-pie-${slug(what)}-${year}`, `${what} given to babies in ${year}`, '% of these babies', ['babies']),
        counts.filter((c) => c.value >= 0.015 * total),
        null
      ),
    });
  }
  return out;
};
