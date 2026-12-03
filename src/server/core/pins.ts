/**
 * Days already posted keep the charts they were posted with, whatever the bank becomes.
 * Add a day here before changing the bank once that day has been posted (posts go up at 12:00 UTC).
 * tools/bank/build.ts always keeps these charts and fails if one is missing.
 */
export const PINNED: Readonly<Record<number, readonly [string, string, string]>> = {
  0: ['wb-line-nv-ind-totl-kd-zg-cri', 'wiki-bar-pasta-shapes', 'wb-pie-age-mar'],
  1: ['noaa-line-rain-month-tampa', 'noaa-bar-west-2022', 'wb-pie-land-idn'],
  // Days 2-22 (4-24 Dec 2026): the launch weeks, picked by hand for charts people can guess.
  2: ['wiki-line-mariah-carey', 'wiki-bar-pokemon', 'wiki-pie-streaming-services'],
  3: ['wiki-line-halloween', 'wiki-bar-fast-food-chains', 'ssa-pie-harry-potter-names-2010'],
  4: ['ssa-line-moana-f-2000', 'wiki-bar-game-consoles', 'wiki-pie-coffee-chains'],
  5: ['wiki-line-super-bowl', 'wiki-bar-superheroes', 'wiki-pie-pets'],
  6: ['wiki-line-eggnog', 'ssa-bar-disney-heroine-names-2025', 'wiki-pie-phones'],
  7: ['wiki-line-taylor-swift', 'wiki-bar-dog-breeds', 'wiki-pie-video-game-series'],
  8: ['nps-line-month-yose', 'wiki-bar-social-apps', 'ssa-pie-friends-characters-names-2000'],
  9: ['wiki-line-valentine-s-day', 'wiki-bar-month-pumpkin-spice-latte', 'wiki-pie-toy-brands'],
  10: ['ssa-line-arya-f-2005', 'wiki-bar-disney-films', 'wiki-pie-tech-giants'],
  11: ['wiki-line-thanksgiving', 'wiki-bar-coffee-drinks', 'wiki-pie-first-pokemon-partners'],
  12: ['wiki-line-gingerbread', 'wiki-bar-sports', 'ssa-pie-stranger-things-names-2022'],
  13: ['wiki-line-daylight-saving-time', 'wiki-bar-cryptids', 'wiki-pie-ice-cream-flavours'],
  14: ['ssa-line-miley-f-2000', 'wiki-bar-month-hot-chocolate', 'wiki-pie-famous-towers'],
  15: ['wiki-line-ice-cream', 'wiki-bar-dinosaurs', 'nps-pie-utah-2025'],
  16: ['wiki-line-groundhog-day', 'ssa-bar-names-from-greek-myths-2025', 'ssa-pie-twilight-names-2010'],
  17: ['wiki-line-fireworks', 'wiki-bar-sharks', 'wiki-pie-planets-close-to-the-sun'],
  18: ['ssa-line-thor-m-1995', 'wiki-bar-board-games', 'ssa-pie-brady-bunch-names-1970'],
  19: ['wiki-line-winter-solstice', 'nps-bar-month-yell', 'wiki-pie-classic-strategy-games'],
  20: ['wiki-line-april-fools-day', 'wiki-bar-month-candy-corn', 'nps-pie-season-yose'],
  21: ['wiki-line-snowman', 'wiki-bar-cheeses', 'ssa-pie-spellings-of-kaitlyn-2000'],
  22: ['ssa-line-nala-f-2000', 'nps-bar-famous-2025', 'nps-pie-season-yell'],
};
