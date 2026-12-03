/**
 * Days already posted keep the charts they were posted with, whatever the bank becomes.
 * Add a day here before changing the bank once that day has been posted (posts go up at 12:00 UTC).
 * Run 1's two days were retired when the count restarted (RUN in day.ts).
 * tools/bank/build.ts always keeps these charts and fails if one is missing.
 */
export const PINNED: Readonly<Record<number, readonly [string, string, string]>> = {
  // Run 2 (from 3 Dec 2026): days 0-20 picked by hand for charts people can guess.
  0: ['wiki-line-mariah-carey', 'wiki-bar-pokemon', 'wiki-pie-streaming-services'],
  1: ['wiki-line-halloween', 'wiki-bar-fast-food-chains', 'ssa-pie-harry-potter-names-2010'],
  2: ['ssa-line-moana-f-2000', 'wiki-bar-game-consoles', 'wiki-pie-coffee-chains'],
  3: ['wiki-line-super-bowl', 'wiki-bar-superheroes', 'wiki-pie-pets'],
  4: ['wiki-line-eggnog', 'ssa-bar-disney-heroine-names-2025', 'wiki-pie-phones'],
  5: ['wiki-line-taylor-swift', 'wiki-bar-dog-breeds', 'wiki-pie-video-game-series'],
  6: ['nps-line-month-yose', 'wiki-bar-social-apps', 'ssa-pie-friends-characters-names-2000'],
  7: ['wiki-line-valentine-s-day', 'wiki-bar-month-pumpkin-spice-latte', 'wiki-pie-toy-brands'],
  8: ['ssa-line-arya-f-2005', 'wiki-bar-disney-films', 'wiki-pie-tech-giants'],
  9: ['wiki-line-thanksgiving', 'wiki-bar-coffee-drinks', 'wiki-pie-first-pokemon-partners'],
  10: ['wiki-line-gingerbread', 'wiki-bar-sports', 'ssa-pie-stranger-things-names-2022'],
  11: ['wiki-line-daylight-saving-time', 'wiki-bar-cryptids', 'wiki-pie-ice-cream-flavours'],
  12: ['ssa-line-miley-f-2000', 'wiki-bar-month-hot-chocolate', 'wiki-pie-famous-towers'],
  13: ['wiki-line-ice-cream', 'wiki-bar-dinosaurs', 'wiki-pie-fast-food-giants'],
  14: ['wiki-line-groundhog-day', 'ssa-bar-names-from-greek-myths-2025', 'ssa-pie-twilight-names-2010'],
  15: ['wiki-line-fireworks', 'wiki-bar-sharks', 'wiki-pie-planets-close-to-the-sun'],
  16: ['ssa-line-thor-m-1995', 'wiki-bar-board-games', 'ssa-pie-brady-bunch-names-1970'],
  17: ['wiki-line-winter-solstice', 'nps-bar-month-yell', 'wiki-pie-classic-strategy-games'],
  18: ['wiki-line-april-fools-day', 'wiki-bar-month-candy-corn', 'nps-pie-season-yose'],
  19: ['wiki-line-snowman', 'wiki-bar-cheeses', 'wiki-pie-dc-heroes'],
  20: ['ssa-line-nala-f-2000', 'nps-bar-famous-2025', 'nps-pie-season-yell'],
};
