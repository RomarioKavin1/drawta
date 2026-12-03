import type { Candidate } from './build';

/**
 * drawta charts must be guessable by most people: a famous thing, a holiday, a name from a film, a brand.
 * Anything that needs local or specialist knowledge (a country's statistics, a city's rainfall, a little-known
 * park, a school topic) is left out, even if the data is good. Pinned charts are kept regardless.
 */

const PARK_PIES = new Set(['nps-pie-dc-ny-2025']);
const PARK_BARS = new Set(['nps-bar-famous-2025']);
const TOP_PARKS = new Set(['nps-bar-month-yell', 'nps-bar-month-zion', 'nps-pie-season-yell', 'nps-pie-season-yose']);

/** Baby names whose curve follows a film, a show, a singer or a sports star. */
const POP_NAMES = new Set(
  `khaleesi arya daenerys elsa nala moana leia anakin kylo neo trinity renesmee cullen bella hermione alexa
  wednesday anastasia miley raven kobe beyonce rihanna adele ariana selena shania celine mariah whitney britney
  shaquille forrest rocky elvis ariel jasmine barbie thor loki arwen legolas shirley marilyn farrah`.split(/\s+/)
);

/** Wikipedia topics that are real but too specialist to guess. */
const NICHE_WIKI = new Set(
  `mitosis periodic-table photosynthesis pythagorean-theorem plate-tectonics water-cycle alpine-skiing asparagus
  chestnut hay-fever monsoon perseids equinox aurora boston-marathon kentucky-derby cicada firefly
  monarch-butterfly hibernation bonfire cranberry-sauce tour-de-france tulip sunflower mango orionids rhubarb
  cross-country-skiing ski-jumping wasp mooncake lunar-eclipse supermoon igloo chess-openings birds mountains
  gemstones chemical-elements quadratic-formula food-chain geminids holly sled-dog solar-eclipse
  meteor-shower mulled-wine air-conditioning met-gala hot-toddy lemon-bar tax-day labor-day memorial-day`.split(/\s+/)
);

/**
 * Charts dropped after checking their numbers (audit 4 Dec 2026): Wikipedia redirects that read near zero,
 * bot-driven shares nobody could guess, jumps from article changes rather than the real world, names whose
 * curve has gaps or no story, and topics too specialist to guess.
 */
const DROPPED = new Set(
  `wiki-pie-search-engines wiki-pie-hot-drinks wiki-pie-ice-cream-flavours wiki-bar-musical-instruments
  wiki-bar-coffee-drinks wiki-bar-month-pumpkin-spice-latte wiki-line-wordle wiki-line-strawberry
  wiki-line-maple-syrup wiki-line-turkey-as-food wiki-line-ice-cream wiki-line-stanley-cup ssa-line-legolas-m-2000
  ssa-line-beyonce-f-1995 nps-pie-dc-ny-2025 wiki-bar-pixar-films wiki-bar-snacks wiki-pie-first-pokemon-partners
  wiki-bar-cheeses wiki-bar-cryptids wiki-bar-board-games wiki-pie-classic-strategy-games wiki-bar-sharks
  wiki-bar-theme-parks wiki-bar-space-missions wiki-bar-month-kite wiki-bar-month-heat-wave ssa-line-marilyn-f-1915
  ssa-line-raven-f-1990 ssa-line-anastasia-f-1985 ssa-pie-mad-men-names-2010 ssa-pie-succession-names-2022
  wiki-line-valentine-s-day ssa-pie-royal-baby-names-2016 ssa-bar-month-names-2025 wiki-bar-planets-and-friends`.split(
    /\s+/
  )
);

/** Why a candidate is too niche, or null when it is fine. */
export const niche = (c: Candidate): string | null => {
  const id = c.chart.id;
  if (DROPPED.has(id)) return 'niche: dropped after audit';
  switch (c.source) {
    case 'worldbank':
      return 'niche: country statistics';
    case 'noaa':
      return 'niche: local weather';
    case 'nps': {
      // Only the best-known few, so park charts stay rare and two never land on one day by chance.
      if (c.chart.kind === 'pie') return PARK_PIES.has(id) || TOP_PARKS.has(id) ? null : 'niche: park chart';
      if (c.chart.kind === 'bar') return PARK_BARS.has(id) || TOP_PARKS.has(id) ? null : 'niche: park chart';
      return 'niche: park visits line';
    }
    case 'ssa': {
      if (id.startsWith('ssa-line-'))
        return POP_NAMES.has(id.split('-')[2] ?? '') ? null : 'niche: name with no famous story';
      if (id.startsWith('ssa-bar-years-')) return 'niche: one ordinary name over the years';
      if (id.startsWith('ssa-pie-spellings-')) return 'niche: name spellings';
      return null;
    }
    case 'surveys':
      return null;
    case 'wikimedia': {
      const topic = id.replace(/^wiki-(line|bar|pie)-(month-)?/, '');
      return NICHE_WIKI.has(topic) ? 'niche: specialist topic' : null;
    }
  }
};
